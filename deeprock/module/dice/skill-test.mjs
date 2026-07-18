import {
  SKILL_TO_ATTRIBUTE,
  SKILL_LABELS,
  ATTRIBUTE_LABELS,
  DIFFICULTY_TIERS,
  totalPenaltyTierIndex,
  clampTierIndex
} from "../config.mjs";

/**
 * Sum of the sources that feed the difficulty-tier lookup: all Wound
 * penalties, the current-stage penalty of all Illnesses, Visibility,
 * Morale, and a Difficulty Penalty the GM calls for this specific test.
 * (Fatigue and Taint are NOT part of this sum - that's a separate figure
 * used elsewhere on the sheet.)
 */
function computeTotalPenalty(actor, difficultyPenalty) {
  let total = 0;

  for (const wound of actor.items.filter(i => i.type === "wound")) {
    total += wound.system.penalty ?? 0;
  }

  for (const illness of actor.items.filter(i => i.type === "illness")) {
    const stageValue = illness.system.stage?.value ?? 0;
    total += illness.system.penalties?.[stageValue - 1] ?? 0;
  }

  total += actor.system.visibility?.value ?? 0;
  total += actor.system.morale?.value ?? 0;
  total += Number(difficultyPenalty) || 0;

  return total;
}

/** Prompt the roller for this test's Difficulty Penalty and slider bonuses. */
async function promptRollOptions(skillLabel) {
  try {
    const result = await foundry.applications.api.DialogV2.input({
      window: { title: game.i18n.format("DEEPROCK.RollDialogTitle", { skill: skillLabel }) },
      content: `
        <div class="form-group">
          <label>${game.i18n.localize("DEEPROCK.RollDialogPrompt")}</label>
          <input type="number" name="difficultyPenalty" value="0" step="1" autofocus>
        </div>
        <div class="form-group">
          <label>
            <input type="checkbox" name="skillSlider">
            ${game.i18n.localize("DEEPROCK.SkillSlider")}
          </label>
        </div>
        <div class="form-group">
          <label>
            <input type="checkbox" name="perkSlider">
            ${game.i18n.localize("DEEPROCK.PerkSlider")}
          </label>
        </div>
      `,
      ok: { label: game.i18n.localize("DEEPROCK.Roll") }
    });
    if (!result) return null;
    return {
      difficultyPenalty: Number(result.difficultyPenalty) || 0,
      skillSlider: !!result.skillSlider,
      perkSlider: !!result.perkSlider
    };
  } catch {
    return null; // dialog dismissed
  }
}

/**
 * Roll a skill test for the given actor and skill key.
 * @param {Actor} actor
 * @param {string} skillKey
 */
export async function rollSkillTest(actor, skillKey) {
  const attributeKey = SKILL_TO_ATTRIBUTE[skillKey];
  if (!attributeKey) {
    ui.notifications.error(`Deeprock | Unknown skill: ${skillKey}`);
    return;
  }

  const skillLabel = SKILL_LABELS[skillKey];
  const attributeLabel = ATTRIBUTE_LABELS[attributeKey];
  const skillValue = actor.system.skills[skillKey]?.value ?? 0;
  const attributeValue = actor.system.attributes[attributeKey]?.value ?? 0;

  const rollOptions = await promptRollOptions(skillLabel);
  if (rollOptions === null) return; // cancelled
  const { difficultyPenalty, skillSlider, perkSlider } = rollOptions;

  const totalPenalty = computeTotalPenalty(actor, difficultyPenalty);
  let tierIndex = totalPenaltyTierIndex(totalPenalty);

  // Roll 3d20. The first die is the "golden die".
  const roll = await new Roll("3d20").evaluate();
  const dice = roll.terms[0].results.map(r => r.result);
  const goldenDie = dice[0];

  let goldenNote = null;
  if (goldenDie === 1) {
    tierIndex -= 1;
    goldenNote = "critical";
  } else if (goldenDie === 20) {
    tierIndex += 1;
    goldenNote = "fumble";
  }

  const zeroSkillApplied = skillValue === 0;
  if (zeroSkillApplied) tierIndex += 1;

  // Skill Slider and Perk Slider each ease the difficulty by one step, and
  // stack with each other, with the zero-skill penalty, and with the
  // golden die crit/fumble.
  if (skillSlider) tierIndex -= 1;
  if (perkSlider) tierIndex -= 1;

  tierIndex = clampTierIndex(tierIndex);
  const testDifficulty = DIFFICULTY_TIERS[tierIndex];
  const targetNumber = attributeValue + testDifficulty;

  // Distribute skill points to minimize the HIGHER of the two lowest dice
  // (that value alone determines pass/fail and Success Level, since success
  // only needs 2 of 3 dice to succeed - see the "effective" derivation
  // below). At each point spent, reduce whichever of the two is currently
  // higher; once they're equal, points keep alternating between them. This
  // is the correct way to minimize a max() under a shared budget - spending
  // everything on one die first (as an earlier version of this script did)
  // is NOT optimal once the two dice are close in value. The third
  // (highest) die is never touched - there is no benefit to a 3rd success.
  const [lowIdx, midIdx] = [0, 1, 2].sort((a, b) => dice[a] - dice[b]);
  const finalDice = [...dice];
  let pool = skillValue;

  while (pool > 0 && (finalDice[lowIdx] > 1 || finalDice[midIdx] > 1)) {
    if (finalDice[midIdx] > 1 && finalDice[midIdx] >= finalDice[lowIdx]) {
      finalDice[midIdx] -= 1;
    } else if (finalDice[lowIdx] > 1) {
      finalDice[lowIdx] -= 1;
    } else {
      break;
    }
    pool -= 1;
  }

  const effective = Math.max(finalDice[lowIdx], finalDice[midIdx]);

  // Success Level: the hardest tier this (adjusted) roll would still clear,
  // relative to the tier actually tested at.
  let passIndex = -1;
  for (let i = DIFFICULTY_TIERS.length - 1; i >= 0; i--) {
    const tn = attributeValue + DIFFICULTY_TIERS[i];
    if (effective <= tn) { passIndex = i; break; }
  }
  const successLevel = passIndex - tierIndex;
  const success = successLevel >= 0;

  await renderResultCard(actor, {
    skillLabel, attributeLabel, skillValue, attributeValue,
    totalPenalty, testDifficulty, targetNumber,
    dice, finalDice, goldenNote, zeroSkillApplied,
    skillSlider, perkSlider,
    effective, success, successLevel, roll
  });
}

function sign(n) {
  return n > 0 ? `+${n}` : `${n}`;
}

async function renderResultCard(actor, data) {
  const diceDisplay = data.dice.map((raw, i) => ({
    raw,
    final: data.finalDice[i],
    reduced: data.finalDice[i] !== raw,
    golden: i === 0
  }));

  const goldenNoteLabel = data.goldenNote === "critical"
    ? game.i18n.localize("DEEPROCK.GoldenCritical")
    : data.goldenNote === "fumble"
      ? game.i18n.localize("DEEPROCK.GoldenFumble")
      : null;

  const content = await foundry.applications.handlebars.renderTemplate(
    "systems/deeprock/templates/chat/skill-test.hbs",
    {
      skillLabel: data.skillLabel,
      attributeLabel: data.attributeLabel,
      attributeValue: data.attributeValue,
      testDifficultySigned: sign(data.testDifficulty),
      targetNumber: data.targetNumber,
      totalPenalty: data.totalPenalty,
      diceDisplay,
      goldenNote: data.goldenNote,
      goldenNoteLabel,
      zeroSkillApplied: data.zeroSkillApplied,
      skillSlider: data.skillSlider,
      perkSlider: data.perkSlider,
      success: data.success,
      successLevelSigned: sign(data.successLevel)
    }
  );

  await ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor }),
    content,
    rolls: [data.roll],
    sound: CONFIG.sounds.dice
  });
}

import {
  SKILL_TO_ATTRIBUTE,
  SKILL_LABELS,
  ATTRIBUTE_LABELS,
  DIFFICULTY_TIERS,
  RANGED_WEAPON_SKILLS,
  totalPenaltyTierIndex,
  clampTierIndex
} from "../config.mjs";
import { computeTotalPenalty } from "./skill-test.mjs";

/** Prompt the roller for aim actions, Difficulty Modifier, committed skill
 *  points, and the Perk Slider. `title` is fully composed by the caller so
 *  it can mention a weapon name when relevant. */
export async function promptRangedAttackOptions(title, skillRank) {
  try {
    const result = await foundry.applications.api.DialogV2.input({
      window: { title },
      content: `
        <div class="form-group">
          <label>${game.i18n.localize("DEEPROCK.AimActions")}</label>
          <select name="aimActions" autofocus>
            <option value="0">0</option>
            <option value="1">1</option>
            <option value="2">2</option>
          </select>
        </div>
        <div class="form-group">
          <label>${game.i18n.localize("DEEPROCK.DifficultyModifierPrompt")}</label>
          <input type="number" name="difficultyModifier" value="0" step="1">
        </div>
        <div class="form-group">
          <label>${game.i18n.localize("DEEPROCK.SkillPointsCommitted")} (0-${skillRank})</label>
          <input type="number" name="committedSkill" value="${skillRank}" min="0" max="${skillRank}" step="1">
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
      aimActions: Math.max(0, Math.min(2, Number(result.aimActions) || 0)),
      difficultyModifier: Number(result.difficultyModifier) || 0,
      committedSkill: Math.max(0, Math.min(skillRank, Number(result.committedSkill) || 0)),
      perkSlider: !!result.perkSlider
    };
  } catch {
    return null; // dialog dismissed
  }
}

/**
 * Core dice/TN/SL resolution for a ranged attack, with no chat output and
 * no weapon-specific side effects. Shared by the plain skill roll
 * (rollRangedAttack) and the weapon-integrated shot (takeShot).
 *
 * @param {Actor} actor
 * @param {string} skillKey - one of RANGED_WEAPON_SKILLS
 * @param {object} options - { aimActions, difficultyModifier, committedSkill, perkSlider }
 */
export async function resolveRangedAttack(actor, skillKey, options) {
  const { aimActions, difficultyModifier, committedSkill, perkSlider } = options;

  const attributeKey = SKILL_TO_ATTRIBUTE[skillKey];
  const skillLabel = SKILL_LABELS[skillKey];
  const attributeLabel = ATTRIBUTE_LABELS[attributeKey];
  const skillRank = actor.system.skills[skillKey]?.value ?? 0;
  const attributeValue = actor.system.attributes[attributeKey]?.value ?? 0;

  const totalPenalty = computeTotalPenalty(actor, difficultyModifier);
  let tierIndex = totalPenaltyTierIndex(totalPenalty);

  // 1d20 baseline, +1 die per aim action taken (max 2 aims -> 3d20). The
  // first die rolled is the golden die.
  const diceCount = 1 + aimActions;
  const roll = await new Roll(`${diceCount}d20`).evaluate();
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

  // Untrained is based on the character's actual skill rank, NOT how many
  // points they chose to commit to this particular shot - a trained
  // character committing 0 points this time is not "unskilled".
  const zeroSkillApplied = skillRank === 0;
  if (zeroSkillApplied) tierIndex += 1;

  // No Skill Slider for ranged attacks - only the Perk Slider applies.
  if (perkSlider) tierIndex -= 1;

  tierIndex = clampTierIndex(tierIndex);
  const testDifficulty = DIFFICULTY_TIERS[tierIndex];
  const targetNumber = attributeValue + testDifficulty;

  // Only one die needs to succeed, so all committed skill points go onto
  // whichever raw die is already lowest - there is no reason to split them.
  // That same die (its NATURAL, pre-skill value) is also "the selected
  // die" used for a weapon's reliability/jam check.
  const lowIdx = dice.reduce((best, val, i) => (val < dice[best] ? i : best), 0);
  const selectedRaw = dice[lowIdx];
  const finalDice = [...dice];
  finalDice[lowIdx] = Math.max(1, finalDice[lowIdx] - committedSkill);

  const effective = Math.min(...finalDice);
  const success = effective <= targetNumber;

  // Simple SL for ranged attacks: every point to spare below the Target
  // Number is +1 SL. A die exactly matching the TN is SL 0. A miss is
  // however many points over the TN (negative).
  const successLevel = targetNumber - effective;

  return {
    skillLabel, attributeLabel, attributeValue,
    aimActions, diceCount,
    skillRank, committedSkill,
    totalPenalty, testDifficulty, targetNumber,
    dice, finalDice, selectedRaw, goldenNote, zeroSkillApplied, perkSlider,
    effective, success, successLevel, roll
  };
}

/**
 * Roll a plain ranged attack for the given actor and skill key (not tied to
 * any specific weapon item - no clip/ammo/jam/wound handling).
 * @param {Actor} actor
 * @param {string} skillKey - one of RANGED_WEAPON_SKILLS
 */
export async function rollRangedAttack(actor, skillKey) {
  if (!RANGED_WEAPON_SKILLS.includes(skillKey)) {
    ui.notifications.error(`Deeprock | Not a ranged weapon skill: ${skillKey}`);
    return;
  }

  const skillLabel = SKILL_LABELS[skillKey];
  const skillRank = actor.system.skills[skillKey]?.value ?? 0;

  const title = game.i18n.format("DEEPROCK.RangedAttackDialogTitle", { skill: skillLabel });
  const options = await promptRangedAttackOptions(title, skillRank);
  if (options === null) return; // cancelled

  const result = await resolveRangedAttack(actor, skillKey, options);
  await renderResultCard(actor, result);
}

function sign(n) {
  return n > 0 ? `+${n}` : `${n}`;
}

/**
 * Render the shared ranged-attack chat card. `extra` carries optional
 * weapon-specific fields (weaponName, jammed, woundInfo, totalArmorPiercing,
 * damageModifier) supplied by takeShot(); a plain skill roll passes none of
 * these and the card simply omits that content.
 */
export async function renderResultCard(actor, data, extra = {}) {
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
    "systems/deeprock/templates/chat/ranged-attack.hbs",
    {
      weaponName: extra.weaponName ?? null,
      jammed: extra.jammed ?? false,
      skillLabel: data.skillLabel,
      attributeLabel: data.attributeLabel,
      attributeValue: data.attributeValue,
      testDifficultySigned: sign(data.testDifficulty),
      targetNumber: data.targetNumber,
      totalPenalty: data.totalPenalty,
      aimActions: data.aimActions,
      diceCount: data.diceCount,
      skillRank: data.skillRank,
      committedSkill: data.committedSkill,
      diceDisplay,
      goldenNote: data.goldenNote,
      goldenNoteLabel,
      zeroSkillApplied: data.zeroSkillApplied,
      perkSlider: data.perkSlider,
      success: data.success,
      successLevelSigned: sign(data.successLevel),
      woundInfo: extra.woundInfo ?? null,
      totalArmorPiercing: extra.totalArmorPiercing ?? null,
      damageModifier: extra.damageModifier ?? null
    }
  );

  await ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor }),
    content,
    rolls: [data.roll],
    sound: CONFIG.sounds.dice
  });
}

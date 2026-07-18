/**
 * Deeprock - Skill Test Macro
 *
 * Rolls a 3d20 skill test for the selected token's actor, using the
 * system's own roll logic (module/dice/skill-test.mjs) - so results always
 * match what you'd get from the character sheet's roll buttons, including
 * the Total Penalty lookup, golden die, Skill/Perk Sliders, and the
 * skill-point allocation.
 *
 * This macro only has to do one thing the sheet doesn't: let you pick
 * WHICH skill to test from a dropdown. Everything else (Difficulty
 * Penalty, sliders, dice, chat card) is handled by the system itself.
 */

const [token] = canvas.tokens.controlled;

if (!token?.actor) {
  ui.notifications.warn("Deeprock | Select a token first.");
} else {
  const actor = token.actor;

  if (actor.type !== "character") {
    ui.notifications.warn("Deeprock | Skill tests are only defined for character actors.");
  } else {
    const { ATTRIBUTE_GROUPS } = await import("/systems/deeprock/module/config.mjs");
    const { rollSkillTest } = await import("/systems/deeprock/module/dice/skill-test.mjs");

    // Build a <select> grouped by Attribute, showing current Attribute and
    // Skill values so you can pick without alt-tabbing to the sheet.
    let options = "";
    for (const group of ATTRIBUTE_GROUPS) {
      const attrValue = actor.system.attributes[group.key]?.value ?? 0;
      options += `<optgroup label="${group.label} (${attrValue})">`;
      for (const skill of group.skills) {
        const skillValue = actor.system.skills[skill.key]?.value ?? 0;
        options += `<option value="${skill.key}">${skill.label} (${skillValue})</option>`;
      }
      options += `</optgroup>`;
    }

    let skillKey = null;
    try {
      skillKey = await foundry.applications.api.DialogV2.prompt({
        window: { title: `${actor.name}: Skill Test` },
        content: `
          <div class="form-group">
            <label>Skill</label>
            <select name="skillKey" autofocus>${options}</select>
          </div>
        `,
        ok: {
          label: "Continue",
          callback: (event, button) => button.form.elements.skillKey.value
        }
      });
    } catch {
      skillKey = null; // dialog dismissed
    }

    if (skillKey) await rollSkillTest(actor, skillKey);
  }
}

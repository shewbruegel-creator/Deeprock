import { SKILL_LABELS } from "../config.mjs";
import { resolveWoundSlot } from "../sheets/item/wound-drop-mixin.mjs";
import { promptRangedAttackOptions, resolveRangedAttack, renderResultCard } from "./ranged-attack.mjs";

/**
 * Take a shot with an equipped Ranged Weapon: prompts for aim/difficulty/
 * committed skill (skill and attribute are fixed by the weapon, not chosen
 * by the player), rolls, checks the weapon's reliability for a jam, and on
 * a hit reports the attached Wound, total Armor Piercing (weapon + loaded
 * ammo, combined into one number), and the ammo's damage modifier (only if
 * non-zero). Always consumes 1 clip and 1 round of the loaded ammo type
 * whenever a shot is actually attempted.
 *
 * @param {Actor} actor
 * @param {Item} weapon - a rangedWeapon item owned by actor
 */
export async function takeShot(actor, weapon) {
  const clipValue = weapon.system.clip?.value ?? 0;
  if (clipValue <= 0) {
    ui.notifications.warn(game.i18n.format("DEEPROCK.ClipEmpty", { weapon: weapon.name }));
    return;
  }

  const skillKey = weapon.system.skill;
  const skillLabel = SKILL_LABELS[skillKey];
  const skillRank = actor.system.skills[skillKey]?.value ?? 0;

  const title = game.i18n.format("DEEPROCK.TakeShotDialogTitle", { weapon: weapon.name });
  const options = await promptRangedAttackOptions(title, skillRank);
  if (options === null) return; // cancelled

  const result = await resolveRangedAttack(actor, skillKey, options);

  // A shot was physically taken - consume 1 round from the clip and 1 unit
  // of the loaded ammo, regardless of hit/miss/jam.
  await weapon.update({ "system.clip.value": Math.max(0, clipValue - 1) });
  const ammoItem = weapon.system.ammunition ? actor.items.get(weapon.system.ammunition) : null;
  if (ammoItem) {
    const nextQuantity = Math.max(0, (ammoItem.system.quantity ?? 0) - 1);
    await ammoItem.update({ "system.quantity": nextQuantity });
  }

  // Reliability/jam check: the NATURAL (pre-skill) value of the same die
  // chosen for skill investment, compared to the weapon's reliability.
  const jammed = result.selectedRaw > weapon.system.reliability;

  if (jammed) {
    await renderResultCard(actor, result, {
      weaponName: weapon.name,
      jammed: true
    });
    return;
  }

  let woundInfo = null;
  let totalArmorPiercing = null;
  let damageModifier = null;

  if (result.success) {
    woundInfo = await resolveWoundSlot(weapon.system.wound);
    const ammoArmorPiercing = ammoItem?.system.armorPiercingModifier ?? 0;
    totalArmorPiercing = (weapon.system.armorPiercing ?? 0) + ammoArmorPiercing;
    const ammoDamageModifier = ammoItem?.system.damageModifier ?? 0;
    damageModifier = ammoDamageModifier !== 0 ? ammoDamageModifier : null;
  }

  await renderResultCard(actor, result, {
    weaponName: weapon.name,
    jammed: false,
    woundInfo,
    totalArmorPiercing,
    damageModifier
  });
}

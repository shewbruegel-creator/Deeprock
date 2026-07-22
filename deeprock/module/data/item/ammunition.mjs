import { CALIBER_KEYS } from "../../config.mjs";

/**
 * Ammunition item data.
 *
 * Complexity and Rarity are numeric scores (1-200), matching the pattern
 * used for Energy Source, rather than the generic Complexity/Rarity-string
 * pair used by other physical items.
 */
export default class AmmunitionData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const fields = foundry.data.fields;
    return {
      caliber: new fields.StringField({
        required: true,
        initial: CALIBER_KEYS[0], // "lightPistol"
        choices: CALIBER_KEYS
      }),
      quantity: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 1, min: 1, max: 200 }),
      complexity: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 10, min: 1, max: 200 }),
      rarity: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 90, min: 1, max: 200 }),
      damageModifier: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 0 }),
      armorPiercingModifier: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 0 }),
      description: new fields.HTMLField({ required: false, blank: true, initial: "" })
    };
  }
}

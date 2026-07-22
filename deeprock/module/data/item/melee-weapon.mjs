import { MELEE_WEAPON_SKILLS } from "../../config.mjs";

/**
 * Melee Weapon item data.
 *
 * wound1/wound2/wound3 store the UUID of a dropped Wound item (a
 * "template" wound this weapon inflicts on a hit) - not embedded data,
 * just a reference. Resolved for display by the sheet/actor sheet.
 */
export default class MeleeWeaponData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const fields = foundry.data.fields;
    return {
      equipped: new fields.BooleanField({ required: true, initial: false }),
      skill: new fields.StringField({
        required: true,
        initial: MELEE_WEAPON_SKILLS[0], // "meleeWeapons"
        choices: MELEE_WEAPON_SKILLS
      }),
      armorPiercing: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 0 }),
      wound1: new fields.StringField({ required: false, blank: true, initial: "" }),
      wound2: new fields.StringField({ required: false, blank: true, initial: "" }),
      wound3: new fields.StringField({ required: false, blank: true, initial: "" }),
      concealment: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 30, min: 1, max: 200 }),
      rarity: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 60, min: 1, max: 200 }),
      complexity: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 30, min: 1, max: 200 }),
      description: new fields.HTMLField({ required: false, blank: true, initial: "" })
    };
  }
}

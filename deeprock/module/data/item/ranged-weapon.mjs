import { RANGED_WEAPON_SKILLS, CALIBER_KEYS } from "../../config.mjs";

/**
 * Ranged Weapon item data.
 *
 * "wound" stores the UUID of a dropped Wound item (a "template" wound this
 * weapon inflicts on a hit) - not embedded data, just a reference.
 *
 * "ammunition" stores the item ID of the currently selected Ammunition item
 * from the same actor's inventory (matched by caliber). It is a plain ID,
 * not a full UUID, since the ammo is expected to live on the same actor as
 * the weapon.
 */
export default class RangedWeaponData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const fields = foundry.data.fields;
    return {
      equipped: new fields.BooleanField({ required: true, initial: false }),
      skill: new fields.StringField({
        required: true,
        initial: RANGED_WEAPON_SKILLS[0], // "pistols"
        choices: RANGED_WEAPON_SKILLS
      }),
      armorPiercing: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 0 }),
      wound: new fields.StringField({ required: false, blank: true, initial: "" }),
      reliability: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 18, min: 1, max: 20 }),
      rof1: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 0 }),
      rof2: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 0 }),
      rof3: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 0 }),
      caliber: new fields.StringField({
        required: true,
        initial: CALIBER_KEYS[0], // "lightPistol"
        choices: CALIBER_KEYS
      }),
      ammunition: new fields.StringField({ required: false, blank: true, initial: "" }),
      clip: new fields.SchemaField({
        value: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 0, min: 0 }),
        max: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 6, min: 0 })
      }),
      concealment: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 30, min: 1, max: 200 }),
      rarity: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 60, min: 1, max: 200 }),
      complexity: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 30, min: 1, max: 200 }),
      description: new fields.HTMLField({ required: false, blank: true, initial: "" })
    };
  }
}

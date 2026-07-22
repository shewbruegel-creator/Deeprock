/**
 * Thrown Weapon item data. Always governed by the Thrown Weapons skill, so
 * there is no skill choice field (unlike Melee/Ranged).
 *
 * woundDirect/woundArea store the UUID of a dropped Wound item each - not
 * embedded data, just a reference, resolved for display by the sheet/actor
 * sheet.
 */
export default class ThrownWeaponData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const fields = foundry.data.fields;
    return {
      equipped: new fields.BooleanField({ required: true, initial: false }),
      woundDirect: new fields.StringField({ required: false, blank: true, initial: "" }),
      woundArea: new fields.StringField({ required: false, blank: true, initial: "" }),
      areaRange: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 0, min: 0 }),
      shrapnel: new fields.BooleanField({ required: true, initial: false }),
      reliability: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 18, min: 1, max: 20 }),
      armorPiercing: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 0 }),
      concealment: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 30, min: 1, max: 200 }),
      rarity: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 60, min: 1, max: 200 }),
      complexity: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 30, min: 1, max: 200 }),
      description: new fields.HTMLField({ required: false, blank: true, initial: "" })
    };
  }
}

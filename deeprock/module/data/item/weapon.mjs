import { physicalFields } from "../helpers/fields.mjs";

export default class WeaponData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const fields = foundry.data.fields;
    return {
      ...physicalFields(),
      category: new fields.StringField({ required: true, blank: true, initial: "" }),
      equipped: new fields.BooleanField({ required: true, initial: false }),
      damage: new fields.StringField({ required: true, blank: true, initial: "" }),
      damageType: new fields.StringField({ required: true, blank: true, initial: "" }),
      weaponType: new fields.StringField({
        required: true,
        initial: "melee",
        choices: ["ranged", "melee", "thrown"]
      }),
      armorPiercing: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 0 }),
      caliber: new fields.StringField({ required: true, blank: true, initial: "" }),
      clip: new fields.SchemaField({
        value: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 0, min: 0 }),
        max: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 0, min: 0 })
      }),
      reliability: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 0 }),
      jammed: new fields.BooleanField({ required: true, initial: false })
    };
  }
}

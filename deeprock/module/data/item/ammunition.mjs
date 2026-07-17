import { physicalFields, quantityField } from "../helpers/fields.mjs";

export default class AmmunitionData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const fields = foundry.data.fields;
    return {
      ...physicalFields(),
      quantity: quantityField(),
      caliber: new fields.StringField({ required: true, blank: true, initial: "" }),
      damageModifier: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 0 }),
      armorPiercingModifier: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 0 })
    };
  }
}

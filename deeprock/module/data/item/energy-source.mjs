import { physicalFields, quantityField, conditionField } from "../helpers/fields.mjs";

export default class EnergySourceData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const fields = foundry.data.fields;
    return {
      ...physicalFields(),
      quantity: quantityField(),
      condition: conditionField(),
      type: new fields.StringField({ required: true, blank: true, initial: "" })
    };
  }
}

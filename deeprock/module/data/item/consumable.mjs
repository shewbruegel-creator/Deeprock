import { physicalFields, quantityField } from "../helpers/fields.mjs";

export default class ConsumableData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const fields = foundry.data.fields;
    return {
      ...physicalFields(),
      quantity: quantityField(),
      type: new fields.StringField({ required: true, blank: true, initial: "" })
    };
  }
}

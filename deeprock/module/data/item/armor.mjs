import { physicalFields, conditionField } from "../helpers/fields.mjs";

export default class ArmorData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const fields = foundry.data.fields;
    return {
      ...physicalFields(),
      bonus: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 0 }),
      equipped: new fields.BooleanField({ required: true, initial: false }),
      condition: conditionField()
    };
  }
}

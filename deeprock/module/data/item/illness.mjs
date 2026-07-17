import { physicalFields } from "../helpers/fields.mjs";

export default class IllnessData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const fields = foundry.data.fields;
    return {
      ...physicalFields(),
      stage: new fields.SchemaField({
        value: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 0, min: 0 }),
        max: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 0, min: 0 })
      }),
      // One penalty entry per stage, e.g. penalties[0] applies at stage 1.
      penalties: new fields.ArrayField(
        new fields.NumberField({ required: true, integer: true, nullable: false, initial: 0 })
      )
    };
  }
}

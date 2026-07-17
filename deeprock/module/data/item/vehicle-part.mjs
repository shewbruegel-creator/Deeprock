import { physicalFields } from "../helpers/fields.mjs";

export default class VehiclePartData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const fields = foundry.data.fields;
    return {
      ...physicalFields(),
      armor: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 0 }),
      installed: new fields.BooleanField({ required: true, initial: false }),
      category: new fields.StringField({ required: true, blank: true, initial: "" })
    };
  }
}

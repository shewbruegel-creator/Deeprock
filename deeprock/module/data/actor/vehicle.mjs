import { ratingField, valueField, conditionField } from "../helpers/fields.mjs";

export default class VehicleData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const fields = foundry.data.fields;

    return {
      attributes: new fields.SchemaField({
        speed: ratingField(),
        handling: ratingField(),
        power: ratingField()
      }),

      armor: valueField(),
      roadCondition: valueField(),
      condition: conditionField(),
      fuel: conditionField(),
      fuelType: new fields.StringField({ required: true, blank: true, initial: "" }),

      biography: new fields.HTMLField({ required: false, blank: true, initial: "" })
    };
  }

  /** @override */
  prepareDerivedData() {
    // Example hook for later: clamp condition/fuel to their max, apply part bonuses, etc.
  }
}

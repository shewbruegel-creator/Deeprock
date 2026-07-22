import { RESOURCE_TYPE_KEYS } from "../../config.mjs";

/**
 * Resource item data. Rarity is a numeric score (1-200), matching the
 * pattern used for Ammunition and Energy Source.
 */
export default class ResourceData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const fields = foundry.data.fields;
    return {
      type: new fields.StringField({
        required: true,
        initial: "mineral",
        choices: RESOURCE_TYPE_KEYS
      }),
      quantity: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 1, min: 1, max: 200 }),
      rarity: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 90, min: 1, max: 200 }),
      irradiation: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 0, min: 0 }),
      description: new fields.HTMLField({ required: false, blank: true, initial: "" })
    };
  }
}

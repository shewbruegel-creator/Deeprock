/**
 * Energy Source item data.
 *
 * Unlike other physical items, Energy Source's Complexity and Rarity are
 * numeric scores (1-200) rather than the generic Complexity/Rarity-string
 * pair used elsewhere, per the game's specific design for this item type.
 * "Capacity" is what was originally called "condition" for this item type -
 * same field, clearer name.
 */
export default class EnergySourceData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const fields = foundry.data.fields;
    return {
      capacity: new fields.SchemaField({
        value: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 0, min: 0 }),
        max: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 0, min: 0 })
      }),
      type: new fields.StringField({
        required: true,
        initial: "gasoline",
        choices: ["gasoline", "battery", "nuclear", "arcane"]
      }),
      quantity: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 1, min: 1, max: 200 }),
      complexity: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 10, min: 1, max: 200 }),
      rarity: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 70, min: 1, max: 200 }),
      description: new fields.HTMLField({ required: false, blank: true, initial: "" })
    };
  }
}

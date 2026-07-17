/**
 * Shared field-building helpers for Deeprock data models.
 * Keeping these in one place means every model builds its schema the same way.
 */

/** A simple rated value, e.g. an Attribute or a Skill. */
export function ratingField(initial = 0) {
  const fields = foundry.data.fields;
  return new fields.SchemaField({
    value: new fields.NumberField({ required: true, integer: true, nullable: false, initial })
  });
}

/** An uncapped numeric value, e.g. Speed. */
export function valueField(initial = 0) {
  const fields = foundry.data.fields;
  return new fields.SchemaField({
    value: new fields.NumberField({ required: true, integer: true, nullable: false, initial })
  });
}

/** A bounded value/min/max tracker, e.g. Fatigue, Morale, Visibility, Cover, Taint. */
export function trackField({ value = 0, min = 0, max = 10 } = {}) {
  const fields = foundry.data.fields;
  return new fields.SchemaField({
    value: new fields.NumberField({ required: true, integer: true, nullable: false, initial: value }),
    min: new fields.NumberField({ required: true, integer: true, nullable: false, initial: min }),
    max: new fields.NumberField({ required: true, integer: true, nullable: false, initial: max })
  });
}

/** A current/maximum pair, used for durability, clip contents, fuel level, etc. */
export function conditionField(initial = 0) {
  const fields = foundry.data.fields;
  return new fields.SchemaField({
    value: new fields.NumberField({ required: true, integer: true, nullable: false, initial }),
    max: new fields.NumberField({ required: true, integer: true, nullable: false, initial })
  });
}

/** Fields shared by every piece of physical gear: Complexity, Rarity, Description. */
export function physicalFields() {
  const fields = foundry.data.fields;
  return {
    complexity: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 0, min: 0 }),
    rarity: new fields.StringField({ required: true, blank: false, initial: "common" }),
    description: new fields.HTMLField({ required: false, blank: true, initial: "" })
  };
}

/** A stackable quantity counter. */
export function quantityField(initial = 1) {
  const fields = foundry.data.fields;
  return new fields.NumberField({ required: true, integer: true, nullable: false, initial, min: 0 });
}

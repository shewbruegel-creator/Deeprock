/**
 * Illness item data.
 *
 * Diseases always have exactly 4 stages, so "stage" is just the current
 * stage (1-4) rather than a value/max pair - the max is a fixed game rule,
 * not per-instance data. "descriptions" and "penalties" are parallel
 * 4-entry arrays, one slot per stage (index 0 = stage 1, etc.).
 *
 * "penalty" is NOT a stored field - it is derived automatically as
 * whichever penalties[] entry matches the current stage, recomputed
 * whenever either changes.
 */
export default class IllnessData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const fields = foundry.data.fields;
    return {
      stage: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 1, min: 1, max: 4 }),
      descriptions: new fields.ArrayField(
        new fields.StringField({ required: true, blank: true, initial: "" }),
        { initial: ["", "", "", ""] }
      ),
      penalties: new fields.ArrayField(
        new fields.NumberField({ required: true, integer: true, nullable: false, initial: 0 }),
        { initial: [0, 0, 0, 0] }
      )
    };
  }

  /** @override */
  prepareDerivedData() {
    this.penalty = this.penalties?.[this.stage - 1] ?? 0;
  }
}

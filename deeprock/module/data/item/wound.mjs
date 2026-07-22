/**
 * Wound item data.
 *
 * Penalty is NOT a stored field - it is derived automatically as
 * Damage + Shock, recomputed whenever either changes.
 */
import { WOUND_TYPE_KEYS } from "../../config.mjs";

export default class WoundData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const fields = foundry.data.fields;
    return {
      damage: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 15 }),
      shock: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 15 }),
      type: new fields.StringField({
        required: true,
        initial: WOUND_TYPE_KEYS[0], // "gunshot"
        choices: WOUND_TYPE_KEYS
      })
    };
  }

  /** @override */
  prepareDerivedData() {
    this.penalty = (this.damage ?? 0) + (this.shock ?? 0);
  }
}

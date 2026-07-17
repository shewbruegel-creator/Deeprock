export default class WoundData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const fields = foundry.data.fields;
    return {
      penalty: new fields.NumberField({ required: true, integer: true, nullable: false, initial: 0 }),
      damageType: new fields.StringField({ required: true, blank: true, initial: "" })
    };
  }
}

export default class PerkData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const fields = foundry.data.fields;
    return {
      description: new fields.HTMLField({ required: false, blank: true, initial: "" }),
      type: new fields.StringField({ required: true, blank: true, initial: "" }),
      prerequisites: new fields.StringField({ required: false, blank: true, initial: "" })
    };
  }
}

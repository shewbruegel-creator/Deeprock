const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ItemSheetV2 } = foundry.applications.sheets;

const STAGE_COUNT = 4;

export default class IllnessSheet extends HandlebarsApplicationMixin(ItemSheetV2) {

  /** @override */
  static DEFAULT_OPTIONS = {
    classes: ["deeprock", "sheet", "item", "illness"],
    position: { width: 460, height: 560 },
    window: { resizable: true },
    form: { submitOnChange: true },
    actions: {
      editImage: this.#onEditImage,
      adjustStage: this.#onAdjustStage
    }
  };

  /** @override */
  static PARTS = {
    form: { template: "systems/deeprock/templates/item/illness.hbs", scrollable: [""] }
  };

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    context.item = this.item;
    context.system = this.item.system;

    context.stages = Array.from({ length: STAGE_COUNT }, (_, i) => ({
      index: i,
      number: i + 1,
      current: this.item.system.stage === i + 1,
      description: this.item.system.descriptions?.[i] ?? "",
      penalty: this.item.system.penalties?.[i] ?? 0
    }));

    return context;
  }

  static async #onEditImage(event, target) {
    const attr = target.dataset.edit || "img";
    const current = foundry.utils.getProperty(this.item, attr);
    const picker = new foundry.applications.apps.FilePicker.implementation({
      type: "image",
      current,
      callback: path => this.item.update({ [attr]: path })
    });
    picker.render(true);
  }

  static async #onAdjustStage(event, target) {
    const delta = Number(target.dataset.delta) || 0;
    const next = Math.max(1, Math.min(STAGE_COUNT, this.item.system.stage + delta));
    await this.item.update({ "system.stage": next });
  }
}

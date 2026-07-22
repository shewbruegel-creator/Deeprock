const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ItemSheetV2 } = foundry.applications.sheets;

import { RESOURCE_TYPES } from "../../config.mjs";

export default class ResourceSheet extends HandlebarsApplicationMixin(ItemSheetV2) {

  /** @override */
  static DEFAULT_OPTIONS = {
    classes: ["deeprock", "sheet", "item", "resource"],
    position: { width: 420, height: 440 },
    window: { resizable: true },
    form: { submitOnChange: true },
    actions: {
      editImage: this.#onEditImage
    }
  };

  /** @override */
  static PARTS = {
    form: { template: "systems/deeprock/templates/item/resource.hbs", scrollable: [""] }
  };

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    context.item = this.item;
    context.system = this.item.system;
    context.resourceTypes = RESOURCE_TYPES.map(t => ({
      key: t.key,
      label: t.label,
      selected: this.item.system.type === t.key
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
}

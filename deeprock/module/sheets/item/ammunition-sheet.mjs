const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ItemSheetV2 } = foundry.applications.sheets;

import { CALIBERS } from "../../config.mjs";

export default class AmmunitionSheet extends HandlebarsApplicationMixin(ItemSheetV2) {

  /** @override */
  static DEFAULT_OPTIONS = {
    classes: ["deeprock", "sheet", "item", "ammunition"],
    position: { width: 420, height: 480 },
    window: { resizable: true },
    form: { submitOnChange: true },
    actions: {
      editImage: this.#onEditImage
    }
  };

  /** @override */
  static PARTS = {
    form: { template: "systems/deeprock/templates/item/ammunition.hbs", scrollable: [""] }
  };

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    context.item = this.item;
    context.system = this.item.system;
    context.calibers = CALIBERS.map(c => ({
      key: c.key,
      label: c.label,
      selected: this.item.system.caliber === c.key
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

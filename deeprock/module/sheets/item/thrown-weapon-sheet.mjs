const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ItemSheetV2 } = foundry.applications.sheets;

import { WoundDropMixin, resolveWoundSlot } from "./wound-drop-mixin.mjs";

export default class ThrownWeaponSheet extends WoundDropMixin(HandlebarsApplicationMixin(ItemSheetV2)) {

  /** @override */
  static DEFAULT_OPTIONS = {
    classes: ["deeprock", "sheet", "item", "thrown-weapon"],
    position: { width: 460, height: 600 },
    window: { resizable: true },
    form: { submitOnChange: true },
    actions: {
      editImage: this.#onEditImage
    }
  };

  /** @override */
  static PARTS = {
    form: { template: "systems/deeprock/templates/item/thrown-weapon.hbs", scrollable: [""] }
  };

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    context.item = this.item;
    context.system = this.item.system;

    context.woundDirect = await resolveWoundSlot(this.item.system.woundDirect);
    context.woundArea = await resolveWoundSlot(this.item.system.woundArea);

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

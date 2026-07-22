const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ItemSheetV2 } = foundry.applications.sheets;

import { MELEE_WEAPON_SKILLS, SKILL_LABELS } from "../../config.mjs";
import { WoundDropMixin, resolveWoundSlot } from "./wound-drop-mixin.mjs";

export default class MeleeWeaponSheet extends WoundDropMixin(HandlebarsApplicationMixin(ItemSheetV2)) {

  /** @override */
  static DEFAULT_OPTIONS = {
    classes: ["deeprock", "sheet", "item", "melee-weapon"],
    position: { width: 460, height: 560 },
    window: { resizable: true },
    form: { submitOnChange: true },
    actions: {
      editImage: this.#onEditImage
    }
  };

  /** @override */
  static PARTS = {
    form: { template: "systems/deeprock/templates/item/melee-weapon.hbs", scrollable: [""] }
  };

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    context.item = this.item;
    context.system = this.item.system;

    context.skills = MELEE_WEAPON_SKILLS.map(key => ({
      key,
      label: SKILL_LABELS[key],
      selected: this.item.system.skill === key
    }));

    context.woundSlots = await Promise.all(
      ["wound1", "wound2", "wound3"].map(async field => ({
        field,
        data: await resolveWoundSlot(this.item.system[field])
      }))
    );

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

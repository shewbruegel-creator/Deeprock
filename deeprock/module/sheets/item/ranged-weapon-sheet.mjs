const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ItemSheetV2 } = foundry.applications.sheets;

import { RANGED_WEAPON_SKILLS, SKILL_LABELS, CALIBERS } from "../../config.mjs";
import { WoundDropMixin, resolveWoundSlot } from "./wound-drop-mixin.mjs";

export default class RangedWeaponSheet extends WoundDropMixin(HandlebarsApplicationMixin(ItemSheetV2)) {

  /** @override */
  static DEFAULT_OPTIONS = {
    classes: ["deeprock", "sheet", "item", "ranged-weapon"],
    position: { width: 460, height: 680 },
    window: { resizable: true },
    form: { submitOnChange: true },
    actions: {
      editImage: this.#onEditImage
    }
  };

  /** @override */
  static PARTS = {
    form: { template: "systems/deeprock/templates/item/ranged-weapon.hbs", scrollable: [""] }
  };

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    context.item = this.item;
    context.system = this.item.system;

    context.skills = RANGED_WEAPON_SKILLS.map(key => ({
      key,
      label: SKILL_LABELS[key],
      selected: this.item.system.skill === key
    }));

    context.calibers = CALIBERS.map(c => ({
      key: c.key,
      label: c.label,
      selected: this.item.system.caliber === c.key
    }));

    context.wound = await resolveWoundSlot(this.item.system.wound);

    // Ammunition options: only Ammunition items on the same actor whose
    // caliber matches this weapon's caliber. If this weapon isn't on an
    // actor (a world/unowned item), there's no inventory to draw from.
    const actor = this.item.actor;
    context.ammoOptions = actor
      ? actor.items
          .filter(i => i.type === "ammunition" && i.system.caliber === this.item.system.caliber)
          .map(a => ({
            id: a.id,
            label: `${a.name} (${a.system.quantity})`,
            selected: a.id === this.item.system.ammunition
          }))
      : [];
    context.hasActor = !!actor;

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

import { WOUND_TYPE_LABELS } from "../../config.mjs";

/**
 * Adds drag-and-drop support for dropping a Wound item onto a designated
 * slot in a weapon sheet. Each drop-zone element in the template must carry
 * a `data-wound-field` attribute naming the schema field (under `system.`)
 * to write the dropped Wound's UUID into, e.g. `data-wound-field="wound1"`
 * writes to `system.wound1`. A button with `data-action="clearWoundSlot"`
 * and the same `data-wound-field` attribute clears that slot.
 *
 * Usage: `class MeleeWeaponSheet extends WoundDropMixin(HandlebarsApplicationMixin(ItemSheetV2)) { ... }`
 */
export function WoundDropMixin(Base) {
  return class extends Base {
    /** @override */
    static DEFAULT_OPTIONS = {
      dragDrop: [{ dragSelector: null, dropSelector: ".wound-slot" }],
      actions: {
        clearWoundSlot: this.onClearWoundSlot
      }
    };

    #dragDropHandlers;

    constructor(options = {}) {
      super(options);
      this.#dragDropHandlers = (this.options.dragDrop ?? []).map(config => {
        const handler = new foundry.applications.ux.DragDrop.implementation({
          ...config,
          permissions: {
            dragstart: () => false,
            drop: () => this.isEditable
          },
          callbacks: {
            drop: this.#onDropWound.bind(this)
          }
        });
        return handler;
      });
    }

    /** @override */
    _onRender(context, options) {
      super._onRender(context, options);
      this.#dragDropHandlers.forEach(handler => handler.bind(this.element));
    }

    async #onDropWound(event) {
      const slotElement = event.currentTarget.closest("[data-wound-field]");
      const field = slotElement?.dataset.woundField;
      if (!field) return;

      const data = TextEditor.getDragEventData(event);
      if (data?.type !== "Item") return;

      const dropped = await fromUuid(data.uuid);
      if (!dropped || dropped.type !== "wound") {
        ui.notifications.warn(game.i18n.localize("DEEPROCK.OnlyWoundItemsCanBeDropped"));
        return;
      }

      await this.item.update({ [`system.${field}`]: dropped.uuid });
    }

    static async onClearWoundSlot(event, target) {
      const field = target.dataset.woundField;
      if (!field) return;
      await this.item.update({ [`system.${field}`]: "" });
    }
  };
}

/**
 * Resolve a stored Wound UUID (or empty string) into display data for a
 * sheet template. Returns null if the slot is empty or the referenced item
 * no longer exists/isn't a Wound.
 */
export async function resolveWoundSlot(uuid) {
  if (!uuid) return null;
  const wound = await fromUuid(uuid);
  if (!wound || wound.type !== "wound") return null;
  return {
    uuid,
    name: wound.name,
    img: wound.img,
    typeLabel: WOUND_TYPE_LABELS[wound.system.type] ?? wound.system.type,
    damage: wound.system.damage,
    shock: wound.system.shock,
    penalty: wound.system.penalty
  };
}

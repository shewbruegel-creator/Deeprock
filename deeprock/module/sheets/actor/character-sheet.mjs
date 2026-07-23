const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2 } = foundry.applications.sheets;

import { ATTRIBUTE_GROUPS, CALIBER_LABELS, WOUND_TYPE_LABELS, SKILL_LABELS, RESOURCE_TYPE_LABELS } from "../../config.mjs";
import { rollSkillTest } from "../../dice/skill-test.mjs";
import { takeShot } from "../../dice/take-shot.mjs";
import { resolveWoundSlot } from "../item/wound-drop-mixin.mjs";

/** Item types that appear as their own section in the Inventory tab. */
const INVENTORY_TYPES = ["meleeWeapon", "rangedWeapon", "thrownWeapon", "ammunition", "consumable", "armor", "tool", "energySource", "resource"];

export default class CharacterSheet extends HandlebarsApplicationMixin(ActorSheetV2) {

  /** @override */
  static DEFAULT_OPTIONS = {
    classes: ["deeprock", "sheet", "actor", "character"],
    position: { width: 760, height: 800 },
    window: { resizable: true },
    form: { submitOnChange: true },
    actions: {
      editImage: this.#onEditImage,
      itemEdit: this.#onItemEdit,
      itemDelete: this.#onItemDelete,
      itemEquip: this.#onItemEquip,
      adjustValue: this.#onAdjustValue,
      itemAdjustQuantity: this.#onItemAdjustQuantity,
      itemAdjustStage: this.#onItemAdjustStage,
      rollSkill: this.#onRollSkill,
      takeShot: this.#onTakeShot
    }
  };

  /** @override */
  static PARTS = {
    header: { template: "systems/deeprock/templates/actor/parts/header.hbs" },
    tabs: { template: "systems/deeprock/templates/actor/parts/tabs.hbs" },
    attributes: { template: "systems/deeprock/templates/actor/parts/attributes.hbs", scrollable: [""] },
    conditions: { template: "systems/deeprock/templates/actor/parts/conditions.hbs", scrollable: [""] },
    inventory: { template: "systems/deeprock/templates/actor/parts/inventory.hbs", scrollable: [""] },
    combat: { template: "systems/deeprock/templates/actor/parts/combat.hbs", scrollable: [""] },
    perks: { template: "systems/deeprock/templates/actor/parts/perks.hbs", scrollable: [""] }
  };

  /** @override */
  static TABS = {
    primary: {
      tabs: [
        { id: "attributes" },
        { id: "conditions" },
        { id: "inventory" },
        { id: "combat" },
        { id: "perks" }
      ],
      initial: "attributes",
      labelPrefix: "DEEPROCK.Tabs"
    }
  };

  /** Default active tab per group. */
  tabGroups = { primary: "attributes" };

  /* -------------------------------------------- */
  /*  Context Preparation                          */
  /* -------------------------------------------- */

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    context.actor = this.actor;
    context.system = this.actor.system;
    context.tabs = this.#prepareTabs();
    return context;
  }

  /** @override */
  async _preparePartContext(partId, context, options) {
    context = await super._preparePartContext(partId, context, options);
    if (context.tabs[partId]) context.tab = context.tabs[partId];

    switch (partId) {
      case "attributes": this.#prepareAttributes(context); break;
      case "conditions": this.#prepareConditions(context); break;
      case "inventory": this.#prepareInventory(context); break;
      case "combat": await this.#prepareCombat(context); break;
      case "perks": this.#preparePerks(context); break;
    }
    return context;
  }

  #prepareTabs() {
    const group = "primary";
    const active = this.tabGroups[group] ?? this.constructor.TABS[group].initial;
    const tabs = {};
    for (const t of this.constructor.TABS[group].tabs) {
      const label = t.id.charAt(0).toUpperCase() + t.id.slice(1);
      tabs[t.id] = {
        id: t.id,
        group,
        label: `${this.constructor.TABS[group].labelPrefix}.${label}`,
        active: t.id === active,
        cssClass: t.id === active ? "active" : ""
      };
    }
    return tabs;
  }

  #prepareAttributes(context) {
    const system = this.actor.system;
    context.attributeGroups = ATTRIBUTE_GROUPS.map(group => ({
      key: group.key,
      label: group.label,
      value: system.attributes[group.key].value,
      path: `system.attributes.${group.key}.value`,
      skills: group.skills.map(skill => ({
        key: skill.key,
        label: skill.label,
        value: system.skills[skill.key].value,
        path: `system.skills.${skill.key}.value`
      }))
    }));
  }

  #prepareConditions(context) {
    const actor = this.actor;
    const wounds = actor.items.filter(i => i.type === "wound");
    const illnesses = actor.items.filter(i => i.type === "illness");

    let totalPenalty = 0;

    context.wounds = wounds.map(w => {
      const penalty = w.system.penalty ?? 0;
      totalPenalty += penalty;
      return {
        id: w.id,
        name: w.name,
        img: w.img,
        damage: w.system.damage,
        shock: w.system.shock,
        typeLabel: WOUND_TYPE_LABELS[w.system.type] ?? w.system.type,
        penalty
      };
    });

    context.illnesses = illnesses.map(ill => {
      const penalty = ill.system.penalty ?? 0;
      totalPenalty += penalty;
      return {
        id: ill.id,
        name: ill.name,
        img: ill.img,
        stage: ill.system.stage,
        description: ill.system.descriptions?.[ill.system.stage - 1] ?? "",
        penalty
      };
    });

    totalPenalty += actor.system.fatigue?.value ?? 0;

    context.fatigue = actor.system.fatigue;
    context.taint = actor.system.taint;
    context.totalConditionPenalty = totalPenalty;
  }

  #prepareInventory(context) {
    const items = this.actor.items;
    const inventory = {};
    for (const type of INVENTORY_TYPES) {
      inventory[type] = items
        .filter(i => i.type === type)
        .map(i => {
          const entry = { id: i.id, name: i.name, img: i.img, system: i.system };
          if (type === "ammunition" || type === "rangedWeapon") {
            entry.caliberLabel = CALIBER_LABELS[i.system.caliber] ?? i.system.caliber;
          }
          if (type === "meleeWeapon" || type === "rangedWeapon") {
            entry.skillLabel = SKILL_LABELS[i.system.skill] ?? i.system.skill;
          }
          if (type === "resource") {
            entry.resourceTypeLabel = RESOURCE_TYPE_LABELS[i.system.type] ?? i.system.type;
          }
          return entry;
        });
    }
    context.inventory = inventory;
  }

  async #prepareCombat(context) {
    const items = this.actor.items;

    const equippedArmor = items.filter(i => i.type === "armor" && i.system.equipped);
    const armorBonus = equippedArmor.reduce((sum, a) => sum + (a.system.bonus ?? 0), 0);
    const baseArmor = this.actor.system.armor?.value ?? 0;

    const ammoItems = items.filter(i => i.type === "ammunition");

    const equippedMelee = await Promise.all(
      items.filter(i => i.type === "meleeWeapon" && i.system.equipped).map(async w => ({
        id: w.id,
        name: w.name,
        img: w.img,
        skillLabel: SKILL_LABELS[w.system.skill] ?? w.system.skill,
        armorPiercing: w.system.armorPiercing,
        woundSlots: await Promise.all(
          [w.system.wound1, w.system.wound2, w.system.wound3].map(resolveWoundSlot)
        )
      }))
    );

    const equippedRanged = await Promise.all(
      items.filter(i => i.type === "rangedWeapon" && i.system.equipped).map(async w => {
        const matchingAmmo = ammoItems
          .filter(a => a.system.caliber === w.system.caliber)
          .map(a => ({
            id: a.id,
            name: a.name,
            quantity: a.system.quantity,
            selected: a.id === w.system.ammunition
          }));
        return {
          id: w.id,
          name: w.name,
          img: w.img,
          skillLabel: SKILL_LABELS[w.system.skill] ?? w.system.skill,
          armorPiercing: w.system.armorPiercing,
          wound: await resolveWoundSlot(w.system.wound),
          reliability: w.system.reliability,
          rof1: w.system.rof1,
          rof2: w.system.rof2,
          rof3: w.system.rof3,
          caliberLabel: CALIBER_LABELS[w.system.caliber] ?? w.system.caliber,
          clipValue: w.system.clip?.value ?? 0,
          clipMax: w.system.clip?.max ?? 0,
          canFire: (w.system.clip?.value ?? 0) > 0,
          matchingAmmo
        };
      })
    );

    const equippedThrown = await Promise.all(
      items.filter(i => i.type === "thrownWeapon" && i.system.equipped).map(async w => ({
        id: w.id,
        name: w.name,
        img: w.img,
        armorPiercing: w.system.armorPiercing,
        woundDirect: await resolveWoundSlot(w.system.woundDirect),
        woundArea: await resolveWoundSlot(w.system.woundArea),
        areaRange: w.system.areaRange,
        shrapnel: w.system.shrapnel,
        reliability: w.system.reliability
      }))
    );

    context.combat = {
      baseArmor,
      armorBonus,
      totalArmor: baseArmor + armorBonus,
      equippedArmorNames: equippedArmor.map(a => a.name),
      equippedMelee,
      equippedRanged,
      equippedThrown
    };
  }

  #preparePerks(context) {
    context.perks = this.actor.items
      .filter(i => i.type === "perk")
      .map(p => ({
        id: p.id,
        name: p.name,
        img: p.img,
        type: p.system.type,
        prerequisites: p.system.prerequisites,
        description: p.system.description
      }));
  }

  /* -------------------------------------------- */
  /*  Rendering / Listeners                        */
  /* -------------------------------------------- */

  /** @override */
  _onRender(context, options) {
    super._onRender(context, options);

    // Tab navigation. We drive this manually via the confirmed public
    // ActorSheetV2#changeTab API rather than relying on undocumented
    // auto-wiring of a built-in "tab" action.
    this.element.querySelectorAll(".sheet-tabs [data-tab]").forEach(el => {
      el.addEventListener("click", event => {
        event.preventDefault();
        this.changeTab(el.dataset.tab, el.dataset.group || "primary", { event });
      });
    });

    // Weapon clip "current" value: an embedded Item field, so it is not
    // part of the Actor's own form submission and must be written manually.
    this.element.querySelectorAll(".clip-current").forEach(input => {
      input.addEventListener("change", async () => {
        const item = this.actor.items.get(input.dataset.itemId);
        if (!item) return;
        const max = item.system.clip?.max ?? 0;
        const value = Math.max(0, Math.min(max, Number(input.value) || 0));
        await item.update({ "system.clip.value": value });
      });
    });

    // Ammo selection per equipped ranged weapon: an embedded Item field,
    // so it must be written manually (same reason as clip-current above).
    this.element.querySelectorAll(".ammo-select").forEach(select => {
      select.addEventListener("change", async () => {
        const item = this.actor.items.get(select.dataset.itemId);
        if (!item) return;
        await item.update({ "system.ammunition": select.value });
      });
    });
  }

  /* -------------------------------------------- */
  /*  Actions                                      */
  /* -------------------------------------------- */

  static async #onEditImage(event, target) {
    const attr = target.dataset.edit || "img";
    const current = foundry.utils.getProperty(this.actor, attr);
    const picker = new foundry.applications.apps.FilePicker.implementation({
      type: "image",
      current,
      callback: path => this.actor.update({ [attr]: path })
    });
    picker.render(true);
  }

  static async #onItemEdit(event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    item?.sheet.render(true);
  }

  static async #onItemDelete(event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    await item?.delete();
  }

  static async #onItemEquip(event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    if (!item) return;
    const newEquipped = !item.system.equipped;

    // Only one ranged weapon may be equipped at a time - unequip any
    // other ranged weapon before equipping this one.
    if (newEquipped && item.type === "rangedWeapon") {
      const others = this.actor.items.filter(i =>
        i.type === "rangedWeapon" && i.id !== item.id && i.system.equipped
      );
      for (const other of others) {
        await other.update({ "system.equipped": false });
      }
    }

    await item.update({ "system.equipped": newEquipped });
  }

  static async #onAdjustValue(event, target) {
    const path = target.dataset.path;
    const delta = Number(target.dataset.delta) || 0;
    const track = foundry.utils.getProperty(this.actor.system, path);
    if (!track) return;
    const next = Math.max(track.min, Math.min(track.max, track.value + delta));
    await this.actor.update({ [`system.${path}.value`]: next });
  }

  static async #onItemAdjustQuantity(event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    if (!item) return;
    const delta = Number(target.dataset.delta) || 0;
    const next = Math.max(0, (item.system.quantity ?? 0) + delta);
    await item.update({ "system.quantity": next });
  }

  static async #onItemAdjustStage(event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    if (!item) return;
    const delta = Number(target.dataset.delta) || 0;
    const next = Math.max(1, Math.min(4, (item.system.stage ?? 1) + delta));
    await item.update({ "system.stage": next });
  }

  static async #onRollSkill(event, target) {
    await rollSkillTest(this.actor, target.dataset.skill);
  }

  static async #onTakeShot(event, target) {
    const weapon = this.actor.items.get(target.dataset.itemId);
    if (!weapon) return;
    await takeShot(this.actor, weapon);
  }
}

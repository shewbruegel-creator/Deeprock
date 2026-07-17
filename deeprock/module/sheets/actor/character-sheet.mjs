const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2 } = foundry.applications.sheets;

/** Attributes with their governed skills, in display order. */
const ATTRIBUTE_GROUPS = [
  {
    key: "build", label: "Build",
    skills: [
      { key: "athletics", label: "Athletics" },
      { key: "brawling", label: "Brawling" },
      { key: "heavyGuns", label: "Heavy Guns" },
      { key: "toughness", label: "Toughness" },
      { key: "health", label: "Health" },
      { key: "meleeWeapons", label: "Melee Weapons" }
    ]
  },
  {
    key: "reflex", label: "Reflex",
    skills: [
      { key: "agility", label: "Agility" },
      { key: "pistols", label: "Pistols" },
      { key: "rifles", label: "Rifles" },
      { key: "driving", label: "Driving" },
      { key: "thrownWeapons", label: "Thrown Weapons" },
      { key: "thievery", label: "Thievery" }
    ]
  },
  {
    key: "grit", label: "Grit",
    skills: [
      { key: "deception", label: "Deception" },
      { key: "animalKen", label: "Animal Ken" },
      { key: "carousing", label: "Carousing" },
      { key: "command", label: "Command" },
      { key: "persuasion", label: "Persuasion" },
      { key: "willpower", label: "Willpower" }
    ]
  },
  {
    key: "wits", label: "Wits",
    skills: [
      { key: "chemistry", label: "Chemistry" },
      { key: "engineering", label: "Engineering" },
      { key: "explosives", label: "Explosives" },
      { key: "metalworking", label: "Metalworking" },
      { key: "medicine", label: "Medicine" },
      { key: "research", label: "Research" }
    ]
  },
  {
    key: "senses", label: "Senses",
    skills: [
      { key: "marksmanship", label: "Marksmanship" },
      { key: "pathfinding", label: "Pathfinding" },
      { key: "perception", label: "Perception" },
      { key: "stealth", label: "Stealth" },
      { key: "bushcraft", label: "Bushcraft" },
      { key: "foraging", label: "Foraging" }
    ]
  }
];

/** Item types that appear as their own section in the Inventory tab. */
const INVENTORY_TYPES = ["weapon", "ammunition", "consumable", "armor", "tool", "energySource", "resource"];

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
      adjustValue: this.#onAdjustValue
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
      case "combat": this.#prepareCombat(context); break;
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
      return { id: w.id, name: w.name, img: w.img, penalty, damageType: w.system.damageType };
    });

    context.illnesses = illnesses.map(ill => {
      const stageValue = ill.system.stage?.value ?? 0;
      const stageMax = ill.system.stage?.max ?? 0;
      const penalty = ill.system.penalties?.[stageValue - 1] ?? 0;
      totalPenalty += penalty;
      return { id: ill.id, name: ill.name, img: ill.img, stageValue, stageMax, penalty };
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
        .map(i => ({ id: i.id, name: i.name, img: i.img, system: i.system }));
    }
    context.inventory = inventory;
  }

  #prepareCombat(context) {
    const items = this.actor.items;

    const equippedArmor = items.filter(i => i.type === "armor" && i.system.equipped);
    const armorBonus = equippedArmor.reduce((sum, a) => sum + (a.system.bonus ?? 0), 0);
    const baseArmor = this.actor.system.armor?.value ?? 0;

    const ammoItems = items.filter(i => i.type === "ammunition");

    const equippedWeapons = items
      .filter(i => i.type === "weapon" && i.system.equipped)
      .map(w => {
        const isRanged = w.system.weaponType === "ranged";
        const matchingAmmo = isRanged
          ? ammoItems
              .filter(a => a.system.caliber && a.system.caliber === w.system.caliber)
              .map(a => ({ id: a.id, name: a.name, quantity: a.system.quantity }))
          : [];
        return {
          id: w.id,
          name: w.name,
          img: w.img,
          weaponType: w.system.weaponType,
          damage: w.system.damage,
          damageType: w.system.damageType,
          armorPiercing: w.system.armorPiercing,
          clipValue: w.system.clip?.value ?? 0,
          clipMax: w.system.clip?.max ?? 0,
          jammed: w.system.jammed,
          matchingAmmo,
          selectedAmmo: w.getFlag("deeprock", "selectedAmmo") ?? ""
        };
      });

    context.combat = {
      baseArmor,
      armorBonus,
      totalArmor: baseArmor + armorBonus,
      equippedArmorNames: equippedArmor.map(a => a.name),
      equippedWeapons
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

    // Ammo selection per equipped ranged weapon: stored as a flag since it
    // is a UI convenience link between two Items, not part of either
    // Item's data model.
    this.element.querySelectorAll(".ammo-select").forEach(select => {
      select.addEventListener("change", async () => {
        const item = this.actor.items.get(select.dataset.itemId);
        if (!item) return;
        await item.setFlag("deeprock", "selectedAmmo", select.value || null);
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
    await item.update({ "system.equipped": !item.system.equipped });
  }

  static async #onAdjustValue(event, target) {
    const path = target.dataset.path;
    const delta = Number(target.dataset.delta) || 0;
    const track = foundry.utils.getProperty(this.actor.system, path);
    if (!track) return;
    const next = Math.max(track.min, Math.min(track.max, track.value + delta));
    await this.actor.update({ [`system.${path}.value`]: next });
  }
}

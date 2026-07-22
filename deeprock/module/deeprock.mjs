import * as models from "./data/index.mjs";
import CharacterSheet from "./sheets/actor/character-sheet.mjs";
import EnergySourceSheet from "./sheets/item/energy-source-sheet.mjs";
import AmmunitionSheet from "./sheets/item/ammunition-sheet.mjs";
import WoundSheet from "./sheets/item/wound-sheet.mjs";
import IllnessSheet from "./sheets/item/illness-sheet.mjs";
import MeleeWeaponSheet from "./sheets/item/melee-weapon-sheet.mjs";
import RangedWeaponSheet from "./sheets/item/ranged-weapon-sheet.mjs";
import ThrownWeaponSheet from "./sheets/item/thrown-weapon-sheet.mjs";
import ResourceSheet from "./sheets/item/resource-sheet.mjs";

Hooks.once("init", () => {
  console.log("Deeprock | Initializing system");

  Object.assign(CONFIG.Actor.dataModels, {
    character: models.CharacterData,
    vehicle: models.VehicleData
  });

  Object.assign(CONFIG.Item.dataModels, {
    wound: models.WoundData,
    illness: models.IllnessData,
    meleeWeapon: models.MeleeWeaponData,
    rangedWeapon: models.RangedWeaponData,
    thrownWeapon: models.ThrownWeaponData,
    armor: models.ArmorData,
    vehiclePart: models.VehiclePartData,
    ammunition: models.AmmunitionData,
    perk: models.PerkData,
    energySource: models.EnergySourceData,
    tool: models.ToolData,
    consumable: models.ConsumableData,
    resource: models.ResourceData
  });

  foundry.documents.collections.Actors.registerSheet("deeprock", CharacterSheet, {
    types: ["character"],
    makeDefault: true,
    label: "DEEPROCK.SheetLabel.Character"
  });

  foundry.documents.collections.Items.registerSheet("deeprock", EnergySourceSheet, {
    types: ["energySource"],
    makeDefault: true,
    label: "DEEPROCK.SheetLabel.EnergySource"
  });

  foundry.documents.collections.Items.registerSheet("deeprock", AmmunitionSheet, {
    types: ["ammunition"],
    makeDefault: true,
    label: "DEEPROCK.SheetLabel.Ammunition"
  });

  foundry.documents.collections.Items.registerSheet("deeprock", WoundSheet, {
    types: ["wound"],
    makeDefault: true,
    label: "DEEPROCK.SheetLabel.Wound"
  });

  foundry.documents.collections.Items.registerSheet("deeprock", IllnessSheet, {
    types: ["illness"],
    makeDefault: true,
    label: "DEEPROCK.SheetLabel.Illness"
  });

  foundry.documents.collections.Items.registerSheet("deeprock", MeleeWeaponSheet, {
    types: ["meleeWeapon"],
    makeDefault: true,
    label: "DEEPROCK.SheetLabel.MeleeWeapon"
  });

  foundry.documents.collections.Items.registerSheet("deeprock", RangedWeaponSheet, {
    types: ["rangedWeapon"],
    makeDefault: true,
    label: "DEEPROCK.SheetLabel.RangedWeapon"
  });

  foundry.documents.collections.Items.registerSheet("deeprock", ThrownWeaponSheet, {
    types: ["thrownWeapon"],
    makeDefault: true,
    label: "DEEPROCK.SheetLabel.ThrownWeapon"
  });

  foundry.documents.collections.Items.registerSheet("deeprock", ResourceSheet, {
    types: ["resource"],
    makeDefault: true,
    label: "DEEPROCK.SheetLabel.Resource"
  });
});

import * as models from "./data/index.mjs";
import CharacterSheet from "./sheets/actor/character-sheet.mjs";
import EnergySourceSheet from "./sheets/item/energy-source-sheet.mjs";

Hooks.once("init", () => {
  console.log("Deeprock | Initializing system");

  Object.assign(CONFIG.Actor.dataModels, {
    character: models.CharacterData,
    vehicle: models.VehicleData
  });

  Object.assign(CONFIG.Item.dataModels, {
    wound: models.WoundData,
    illness: models.IllnessData,
    weapon: models.WeaponData,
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
});

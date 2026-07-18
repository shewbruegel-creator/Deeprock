import { ratingField, trackField, valueField } from "../helpers/fields.mjs";

/** The 30 skills tracked by every character. */
const SKILL_KEYS = [
  "athletics", "brawling", "heavyGuns", "toughness", "health", "meleeWeapons",
  "agility", "pistols", "rifles", "driving", "thrownWeapons", "thievery",
  "deception", "animalKen", "carousing", "command", "persuasion", "willpower",
  "chemistry", "engineering", "explosives", "metalworking", "medicine", "research",
  "marksmanship", "pathfinding", "perception", "stealth", "bushcraft", "foraging"
];

export default class CharacterData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const fields = foundry.data.fields;

    const skills = {};
    for (const key of SKILL_KEYS) skills[key] = ratingField();

    return {
      attributes: new fields.SchemaField({
        build: ratingField(),
        reflex: ratingField(),
        grit: ratingField(),
        wits: ratingField(),
        senses: ratingField()
      }),
      skills: new fields.SchemaField(skills),

      // Tracked situational values
      fatigue: trackField({ max: 200 }),
      morale: trackField({ max: 10 }),
      visibility: trackField({ max: 10 }),
      speed: valueField(),
      cover: trackField({ max: 10 }),
      taint: trackField({ max: 200 }),

      // Standalone values
      armor: valueField(),
      research: valueField(),

      biography: new fields.HTMLField({ required: false, blank: true, initial: "" })
    };
  }

  /** @override */
  prepareDerivedData() {
    // Example hook for later: sum equipped Armor items into this.armor.value, etc.
  }
}

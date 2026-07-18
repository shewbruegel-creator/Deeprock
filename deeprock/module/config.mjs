/** Attributes with their governed skills, in display order. Single source of
 *  truth shared by the character sheet and the skill-test roll logic. */
export const ATTRIBUTE_GROUPS = [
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

/** Flat lookup of skill key -> governing attribute key. */
export const SKILL_TO_ATTRIBUTE = ATTRIBUTE_GROUPS.reduce((map, group) => {
  for (const skill of group.skills) map[skill.key] = group.key;
  return map;
}, {});

/** Flat lookup of skill key -> display label. */
export const SKILL_LABELS = ATTRIBUTE_GROUPS.reduce((map, group) => {
  for (const skill of group.skills) map[skill.key] = skill.label;
  return map;
}, {});

/** Flat lookup of attribute key -> display label. */
export const ATTRIBUTE_LABELS = ATTRIBUTE_GROUPS.reduce((map, group) => {
  map[group.key] = group.label;
  return map;
}, {});

/**
 * Test Difficulty tiers, ordered from easiest (index 0) to hardest (index
 * length-1). "Increasing" a step means moving toward a higher index
 * (harder); "decreasing" a step means moving toward a lower index (easier).
 */
export const DIFFICULTY_TIERS = [2, 0, -2, -5, -8, -11, -15];

/** Map a Total Penalty value to its starting Difficulty tier index. */
export function totalPenaltyTierIndex(totalPenalty) {
  if (totalPenalty <= -1) return 0;   // -20 to -1  -> +2
  if (totalPenalty <= 15) return 1;   // 0-15       -> 0
  if (totalPenalty <= 30) return 2;   // 16-30      -> -2
  if (totalPenalty <= 60) return 3;   // 31-60      -> -5
  if (totalPenalty <= 90) return 4;   // 61-90      -> -8
  if (totalPenalty <= 120) return 5;  // 91-120     -> -11
  return 6;                           // 121+       -> -15
}

/** Clamp a tier index to the valid range of DIFFICULTY_TIERS. */
export function clampTierIndex(index) {
  return Math.max(0, Math.min(DIFFICULTY_TIERS.length - 1, index));
}

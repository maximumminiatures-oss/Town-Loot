const DEFAULT_RULES_DATA = Object.freeze({
  gear: [
    { name: "arrows", costGp: 1, quantityDie: "1d20", stackSize: 20, slots: 1, ammoType: "arrows" },
    { name: "backpack", costGp: 2, slots: 0 },
    { name: "caltrops", costGp: 0.5, slots: 1 },
    { name: "crossbow bolts", costGp: 1, quantityDie: "1d20", stackSize: 20, slots: 1, ammoType: "bolts" },
    { name: "crowbar", costGp: 0.5, slots: 1 },
    { name: "flask", costGp: 0.3, slots: 1 },
    { name: "bottle", costGp: 0.3, slots: 1 },
    { name: "flint and steel", costGp: 0.5, slots: 1 },
    { name: "gem", costGp: 14, slots: 1 },
    { name: "grappling hook", costGp: 1, slots: 1 },
    { name: "iron spikes", costGp: 1, quantityDie: "1d10", stackSize: 10, slots: 1 },
    { name: "lantern", costGp: 5, slots: 1, lightSource: "lantern", lit: false },
    { name: "mirror", costGp: 10, slots: 1 },
    { name: "oil flask", costGp: 0.5, slots: 1 },
    { name: "pole", costGp: 0.5, slots: 1 },
    { name: "rations", costGp: 0.5, stackSize: 3, slots: 1 },
    { name: "rope 60'", costGp: 1, slots: 1 },
    { name: "torch", costGp: 0.5, slots: 1, lightSource: "torch", lit: false }
  ],
  weapons: [
    { name: "bastard sword", costGp: 10, slots: 2, damage: "1d8", versatileDamage: "1d10" },
    { name: "club", costGp: 0.05, slots: 1, damage: "1d4" },
    { name: "crossbow", costGp: 8, slots: 1, damage: "1d6", ammoType: "bolts" },
    { name: "dagger", costGp: 1, slots: 1, damage: "1d4" },
    { name: "greataxe", costGp: 10, slots: 2, damage: "1d8", versatileDamage: "1d10" },
    { name: "javelin", costGp: 0.5, slots: 1, damage: "1d4" },
    { name: "longbow", costGp: 8, slots: 1, damage: "1d8", ammoType: "arrows" },
    { name: "longsword", costGp: 9, slots: 1, damage: "1d8" },
    { name: "mace", costGp: 5, slots: 1, damage: "1d6" },
    { name: "shortbow", costGp: 6, slots: 1, damage: "1d4", ammoType: "arrows" },
    { name: "shortsword", costGp: 7, slots: 1, damage: "1d6" },
    { name: "spear", costGp: 0.5, slots: 1, damage: "1d6" },
    { name: "staff", costGp: 0.5, slots: 1, damage: "1d4" },
    { name: "warhammer", costGp: 10, slots: 1, damage: "1d10" }
  ]
});

const wealthMultipliers = {
  struggling: 0.7,
  modest: 1,
  prosperous: 1.65,
  opulent: 2.4
};

const dangerMultipliers = {
  safe: 0.85,
  contested: 1.2,
  dangerous: 1.65,
  cursed: 2.1
};

const magicMultipliers = {
  low: 0.8,
  common: 1,
  high: 1.35,
  wild: 1.7
};

const wealthLevels = {
  struggling: 1,
  modest: 3,
  prosperous: 6,
  opulent: 9
};

const dangerLevelBonuses = {
  safe: -1,
  contested: 0,
  dangerous: 2,
  cursed: 3
};

const NOUN_DISTANCE_WEIGHTS = Object.freeze([5, 4, 4, 3, 3, 3, 2, 2, 2, 1]);
const ADJECTIVE_DISTANCE_WEIGHTS = Object.freeze([20, 18, 16, 12, 9, 5, 4, 3, 2, 1]);
const ADJECTIVE_VALUE_MULTIPLIERS = Object.freeze([0.02, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50]);

const TREASURE_TYPES = Object.freeze([
  {
    key: "herbs",
    label: "Herbs",
    weight: 10,
    baseValueGp: 0.4,
    nouns: ["rotten salt", "parsley", "oregano", "basil", "rosemary", "thyme", "mint", "dill", "pepper", "bay laurel", "lavender", "turmeric", "paprika", "cloves", "cardamom", "nutmeg", "cinnamon", "ginger", "vanilla", "saffron"],
    adjectives: ["rotten", "musty", "dry", "bitter", "fresh", "wild", "dryad's", "witch's", "saint's", "mythic"]
  },
  {
    key: "leather",
    label: "Leather",
    weight: 10,
    baseValueGp: 10,
    nouns: ["scraps", "hide", "pelt", "tanned hide", "leather", "studded leather"],
    adjectives: ["ragged", "rough", "patched", "treated", "soft", "embossed", "fine", "ornate"]
  },
  {
    key: "clothing",
    label: "Clothing",
    weight: 10,
    baseValueGp: 0.6,
    nouns: ["neckerchief", "bandana", "socks", "apron", "skirt", "tunic", "cape", "cloak", "hat", "bonnet", "breeches", "robe", "costume", "boots", "dress", "gown"],
    adjectives: ["tattered", "orcish", "grass", "worn", "peasant", "hemp", "wool", "linen", "merchant", "fancy", "elven", "silk", "embroidered", "magical"]
  },
  {
    key: "dagger",
    label: "Daggers",
    weight: 10,
    baseValueGp: 1,
    nouns: ["shiv", "knife", "cleaver", "dirk", "stiletto", "kukri", "cutlass", "tanto", "kris", "wakizashi"],
    adjectives: ["fake", "rusty", "chipped", "bronze", "iron", "steel", "curved", "ornate", "ritual", "silver"]
  },
  {
    key: "shield",
    label: "Shields",
    weight: 10,
    baseValueGp: 10,
    nouns: ["buckler", "hide shield", "wooden shield", "round shield", "heater shield", "kite shield", "tower shield", "wall shield"],
    adjectives: ["battered", "scarred", "patched", "reinforced", "sturdy", "etched", "blessed", "holy"]
  },
  {
    key: "instrument",
    label: "Instruments",
    weight: 10,
    baseValueGp: 5,
    nouns: ["horn", "pipe", "flute", "fiddle", "lute", "harp", "drum", "dulcimer", "lyre", "organ"],
    adjectives: []
  },
  {
    key: "chainmail",
    label: "Chainmail",
    weight: 4,
    baseValueGp: 60,
    nouns: ["mail links", "ring mail", "chain shirt", "chainmail", "chain hauberk", "fine chainmail"],
    adjectives: ["rusted", "beaten", "oiled", "tempered", "reinforced", "sturdy", "elven", "forged"]
  },
  {
    key: "gems",
    label: "Gems",
    weight: 10,
    baseValueGp: 14,
    nouns: ["quartz", "topaz", "garnet", "opal", "fire opal", "sapphire", "ruby", "emerald", "diamond"],
    adjectives: ["cloudy", "rough", "clear", "bright", "sparkling", "flawless", "cut", "glimmering", "radiant"]
  },
  {
    key: "platemail",
    label: "Platemail",
    weight: 1,
    baseValueGp: 130,
    nouns: ["breastplate", "cuirass", "half plate", "plate mail", "full plate", "full harness", "royal plate"],
    adjectives: ["dented", "polished", "reinforced", "engraved", "gold-inlaid", "ancient", "ceremonial", "ritual", "holy"]
  },
  {
    key: "jewels",
    label: "Jewelry",
    weight: 10,
    baseValueGp: 39,
    nouns: ["buckle", "ring", "earrings", "brooch", "cloak pin", "bracelet", "necklace", "amulet", "medallion", "mask", "crown"],
    adjectives: ["counterfeit", "wood", "cloth", "leather", "bronze", "copper", "nickel", "silver", "gold", "diamond", "lunastone", "ceremonial", "ritual", "holy"]
  },
  { key: "weapon", label: "Weapons", weight: 15, equipmentTable: "weapons" },
  { key: "items", label: "Gear", weight: 10, equipmentTable: "gear" },
  { key: "weapons", label: "Weapons", weight: 5, equipmentTable: "weapons" }
]);

const factionTypeWeights = {
  guild: {
    common: ["items", "jewels", "gems", "clothing", "instrument"],
    rare: ["jewels", "gems", "items", "weapon"]
  },
  crown: {
    common: ["jewels", "shield", "chainmail", "weapon"],
    rare: ["jewels", "platemail", "shield", "chainmail"]
  },
  cult: {
    common: ["dagger", "clothing", "herbs", "items"],
    rare: ["dagger", "clothing"]
  },
  rebels: {
    common: ["dagger", "leather", "weapon", "items"],
    rare: ["dagger", "leather"]
  },
  mages: {
    common: ["herbs", "gems", "clothing", "items"],
    rare: ["gems", "herbs", "clothing"]
  }
};

const HERB_CONTAINERS = Object.freeze(["box", "pouch", "tin", "shaker", "sack"]);
const DIVINE_SUFFIXES = Object.freeze(["Saint Terrangis", "Gede", "Madeera", "Ord", "Memnon", "Ramlaat", "Shune"]);
const SPECIAL_SUFFIX_ADJECTIVES = new Set(["ceremonial", "holy", "ritual"]);

function clampNumber(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : fallback;
}

function clampLevel(level) {
  return Math.max(1, Math.min(10, Math.round(Number(level) || 1)));
}

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function weightedPick(entries, getWeight) {
  const weighted = entries
    .map((entry, index) => ({ entry, weight: Math.max(0, Number(getWeight(entry, index)) || 0) }))
    .filter((item) => item.weight > 0);
  const total = weighted.reduce((sum, item) => sum + item.weight, 0);

  if (!total) return entries[0];

  let roll = Math.random() * total;
  for (const item of weighted) {
    roll -= item.weight;
    if (roll <= 0) return item.entry;
  }

  return weighted[weighted.length - 1].entry;
}

function getScaledIndex(index, count) {
  if (count <= 1) return 0;
  return Math.max(0, Math.min(9, Math.round((index / (count - 1)) * 9)));
}

function getPositionWeight(index, count, level, profile) {
  const distance = Math.abs(getScaledIndex(index, count) - (clampLevel(level) - 1));
  return profile[Math.max(0, Math.min(profile.length - 1, distance))] || 1;
}

function getNounValueMultiplier(index, count) {
  return getPositionWeight(index, count, 10, NOUN_DISTANCE_WEIGHTS);
}

function getAdjectiveValueMultiplier(index, count) {
  const scaledIndex = getScaledIndex(index, count);
  return ADJECTIVE_VALUE_MULTIPLIERS[Math.max(0, Math.min(ADJECTIVE_VALUE_MULTIPLIERS.length - 1, scaledIndex))] || 1;
}

function roundTreasureValue(valueGp) {
  const value = Math.max(0.01, Number(valueGp) || 0.01);
  if (value >= 1000) return Math.round(value / 100) * 100;
  if (value >= 100) return Math.round(value / 10) * 10;
  if (value >= 1) return Math.round(value);
  return Math.max(0.01, Math.round(value * 100) / 100);
}

function rollQuantity(die) {
  const match = String(die || "").match(/^1d(\d+)$/i);
  if (!match) return 1;
  return Math.floor(Math.random() * Number(match[1])) + 1;
}

function coinBreakdown(totalValue) {
  const platinum = Math.floor(totalValue / 1000);
  const gold = Math.floor((totalValue % 1000) / 100);
  const silver = Math.floor((totalValue % 100) / 10);
  const copper = Math.floor(totalValue % 10);

  return { copper, silver, gold, platinum };
}

function settlementLevel(wealth, danger) {
  return clampLevel((wealthLevels[wealth] || 3) + (dangerLevelBonuses[danger] || 0));
}

function buildHolySuffix() {
  return `of ${pick(DIVINE_SUFFIXES)}`;
}

function buildName(category, adjective, noun) {
  if (category.key === "herbs") {
    const container = pick(HERB_CONTAINERS);
    return `a ${container} of ${adjective ? `${adjective} ` : ""}${noun}`;
  }

  const base = adjective ? `${adjective} ${noun}` : noun;
  return SPECIAL_SUFFIX_ADJECTIVES.has(adjective) ? `${base} ${buildHolySuffix()}` : base;
}

function rarityForValue(value, level) {
  const adjusted = value / Math.max(1, level);
  if (adjusted >= 85) return "Legendary";
  if (adjusted >= 28) return "Rare";
  if (adjusted >= 6) return "Uncommon";
  return "Common";
}

function chooseTreasureType(faction, level) {
  const factionWeights = factionTypeWeights[faction] || factionTypeWeights.guild;
  const preferred = level >= 6 ? factionWeights.rare : factionWeights.common;
  const pool = Math.random() < 0.82
    ? TREASURE_TYPES.filter((entry) => preferred.includes(entry.key))
    : TREASURE_TYPES;

  return weightedPick(pool, (entry) => {
    const factionBoost = preferred.includes(entry.key) ? 10 : 1;
    const rarityBoost = entry.key === "platemail" || entry.key === "chainmail"
      ? Math.max(0.5, level / 5)
      : 1;
    return entry.weight * factionBoost * rarityBoost;
  });
}

function buildEquipmentTreasure(category, level) {
  const table = DEFAULT_RULES_DATA[category.equipmentTable] || DEFAULT_RULES_DATA.gear;
  const item = weightedPick(table, () => 1);
  const isSingleTorch = /^torch\b/i.test(String(item?.name || ""));
  const quantity = isSingleTorch ? 1 : rollQuantity(item.quantityDie);
  const displayName = quantity > 1 ? `${item.name} x${quantity}` : item.name;
  const value = roundTreasureValue((Number(item.costGp) || 0) * (quantity > 1 && item.stackSize ? quantity / item.stackSize : 1));

  return {
    name: displayName,
    category: category.label,
    rarity: rarityForValue(value, level),
    value,
    source: pick(["market stall", "locked strongbox", "river barge", "faction cache", "hidden ledger", "confiscated wagon"]),
    level,
    slots: Math.max(1, Number(item.slots ?? 1) || 1)
  };
}

function buildTypedTreasure(category, level) {
  const noun = weightedPick(category.nouns, (_value, index) => getPositionWeight(index, category.nouns.length, level, NOUN_DISTANCE_WEIGHTS));
  const nounIndex = Math.max(0, category.nouns.indexOf(noun));
  const adjective = category.adjectives?.length
    ? weightedPick(category.adjectives, (_value, index) => getPositionWeight(index, category.adjectives.length, level, ADJECTIVE_DISTANCE_WEIGHTS))
    : "";
  const adjectiveIndex = adjective ? Math.max(0, category.adjectives.indexOf(adjective)) : -1;
  const nounMultiplier = getNounValueMultiplier(nounIndex, category.nouns.length);
  const adjectiveMultiplier = adjectiveIndex >= 0 ? getAdjectiveValueMultiplier(adjectiveIndex, category.adjectives.length) : 1;
  const value = roundTreasureValue(category.baseValueGp * nounMultiplier * adjectiveMultiplier);

  return {
    name: buildName(category, adjective, noun),
    category: category.label,
    rarity: rarityForValue(value, level),
    value,
    source: pick(["market stall", "locked strongbox", "river barge", "faction cache", "hidden ledger", "confiscated wagon"]),
    level,
    slots: category.key === "platemail" ? 3 : category.key === "chainmail" ? 2 : 1
  };
}

function buildItems(faction, wealth, danger) {
  const level = settlementLevel(wealth, danger);

  return Array.from({ length: 10 }, (_unused, index) => {
    const category = chooseTreasureType(faction, level);
    const item = category.equipmentTable ? buildEquipmentTreasure(category, level) : buildTypedTreasure(category, level);
    return {
      ...item,
      lot: index + 1
    };
  });
}

function buildLootCategories(items) {
  const categoryTotals = items.reduce((totals, item) => {
    totals[item.category] = (totals[item.category] || 0) + item.value;
    return totals;
  }, {});

  return Object.entries(categoryTotals)
    .map(([name, value]) => ({ name, value: roundTreasureValue(value) }))
    .sort((a, b) => b.value - a.value);
}

function buildRarity(items) {
  const rarityTotals = items.reduce((totals, item) => {
    totals[item.rarity] = (totals[item.rarity] || 0) + item.value;
    return totals;
  }, {});

  return ["Common", "Uncommon", "Rare", "Legendary"]
    .map((name) => ({ name, value: roundTreasureValue(rarityTotals[name] || 0) }))
    .filter((entry) => entry.value > 0);
}

function buildRumors(name, faction, event) {
  return [
    `${name}'s ${faction} contacts are quietly buying information about ${event}.`,
    "A vendor claims one treasure lot is a decoy planted to expose thieves.",
    "Someone altered the ledgers just before the latest caravan arrived."
  ];
}

export function generateSettlementTreasure(input = {}) {
  const name = input.name?.trim() || "Lanternwick";
  const population = clampNumber(input.population, 2400);
  const wealth = input.wealth || "modest";
  const danger = input.danger || "contested";
  const magic = input.magic || "common";
  const faction = input.faction || "guild";
  const event = input.event || "the moon market";

  const baseValue = population * 0.9;
  const totalValue = Math.round(
    baseValue *
      (wealthMultipliers[wealth] || 1) *
      (dangerMultipliers[danger] || 1) *
      (magicMultipliers[magic] || 1)
  );
  const level = settlementLevel(wealth, danger);
  const items = buildItems(faction, wealth, danger);
  const inventoryValue = items.reduce((sum, item) => sum + item.value, 0);
  const categories = buildLootCategories(items);

  return {
    name,
    population,
    wealth,
    danger,
    magic,
    faction,
    event,
    level,
    totalValue: Math.max(totalValue, Math.round(inventoryValue)),
    dangerScore: Math.round((dangerMultipliers[danger] || 1) * 50),
    coins: coinBreakdown(totalValue),
    categories,
    rarity: buildRarity(items),
    items,
    rumors: buildRumors(name, faction, event)
  };
}

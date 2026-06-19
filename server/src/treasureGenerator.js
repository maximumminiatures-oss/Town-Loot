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

const factionItemFlavor = {
  guild: ["sealed trade bars", "merchant ledgers", "silk-wrapped gems"],
  crown: ["tax chests", "stamped ingots", "military pay scrolls"],
  cult: ["obsidian charms", "blood-wax reliquaries", "forbidden icons"],
  rebels: ["coded coin purses", "smuggled blades", "hidden medicine crates"],
  mages: ["unstable crystals", "enchanted ink", "spell-lacquered rings"]
};

const categoryTemplates = [
  { name: "Coin", share: 0.38 },
  { name: "Trade Goods", share: 0.22 },
  { name: "Magic", share: 0.2 },
  { name: "Contraband", share: 0.12 },
  { name: "Relics", share: 0.08 }
];

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function clampNumber(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : fallback;
}

function coinBreakdown(totalValue) {
  const platinum = Math.floor(totalValue / 1000);
  const gold = Math.floor((totalValue % 1000) / 100);
  const silver = Math.floor((totalValue % 100) / 10);
  const copper = Math.floor(totalValue % 10);

  return { copper, silver, gold, platinum };
}

function buildRarity(totalValue, magic) {
  const magicBoost = magicMultipliers[magic] || 1;
  return [
    { name: "Common", value: Math.round(totalValue * 0.52) },
    { name: "Uncommon", value: Math.round(totalValue * 0.28) },
    { name: "Rare", value: Math.round(totalValue * 0.14 * magicBoost) },
    { name: "Legendary", value: Math.max(1, Math.round(totalValue * 0.03 * magicBoost)) }
  ];
}

function buildItems(totalValue, faction) {
  const flavor = factionItemFlavor[faction] || factionItemFlavor.guild;
  return Array.from({ length: 8 }, (_unused, index) => {
    const category = pick(categoryTemplates).name;
    return {
      name: `${pick(flavor)} ${index + 1}`,
      category,
      rarity: pick(["Common", "Uncommon", "Rare", "Oddity"]),
      value: Math.max(8, Math.round((totalValue / 20) * (0.5 + Math.random()))),
      source: pick(["market stall", "locked strongbox", "river barge", "faction cache"])
    };
  });
}

function buildRumors(name, faction, event) {
  return [
    `${name}'s ${faction} contacts are quietly buying information about ${event}.`,
    `A vendor claims one treasure lot is a decoy planted to expose thieves.`,
    `Someone altered the ledgers just before the latest caravan arrived.`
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

  const categories = categoryTemplates.map((category) => ({
    name: category.name,
    value: Math.round(totalValue * category.share)
  }));

  return {
    name,
    population,
    wealth,
    danger,
    magic,
    faction,
    event,
    totalValue,
    dangerScore: Math.round((dangerMultipliers[danger] || 1) * 50),
    coins: coinBreakdown(totalValue),
    categories,
    rarity: buildRarity(totalValue, magic),
    items: buildItems(totalValue, faction),
    rumors: buildRumors(name, faction, event)
  };
}

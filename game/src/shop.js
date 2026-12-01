// shop.js — the seed shop and the harvest market of TUMBUH. The shop sells
// seeds (and compost) for coins; the market buys the whole harvest basket at
// once, at each crop's season-adjusted price. Both are pure state functions
// so the HUD and the screenshots can drive them without the DOM.

import { CROPS, cropById, harvestValue } from './crops.js';
import { seasonOfDay } from './seasons.js';
import { COMPOST_COST } from './config.js';

/** A fresh wallet + stores state. */
export function newEconomy(startCoins, startSeeds) {
  return {
    coins: startCoins,
    seeds: { ...startSeeds },
    harvest: {},
    compost: 1,
    earnedTotal: 0,
    spentTotal: 0,
  };
}

/** Coins in hand. */
export function coinsOf(economy) {
  return economy.coins;
}

/** How many seeds of one crop the player holds. */
export function seedsOf(economy, cropId) {
  return economy.seeds[cropId] ?? 0;
}

/** How many of one crop sit in the harvest basket. */
export function harvestOf(economy, cropId) {
  return economy.harvest[cropId] ?? 0;
}

/** Total items in the harvest basket. */
export function harvestCount(economy) {
  return Object.values(economy.harvest).reduce((n, c) => n + c, 0);
}

/** Total coins the whole basket is worth right now, at today's season. */
export function basketValue(economy, day) {
  const seasonId = seasonOfDay(day).id;
  let total = 0;
  for (const [cropId, count] of Object.entries(economy.harvest)) {
    const crop = cropById(cropId);
    if (crop) total += harvestValue(crop, seasonId) * count;
  }
  return total;
}

/**
 * Buy one seed. Returns true when the purchase went through.
 */
export function buySeed(economy, cropId) {
  const crop = cropById(cropId);
  if (!crop || economy.coins < crop.seedPrice) return false;
  economy.coins -= crop.seedPrice;
  economy.spentTotal += crop.seedPrice;
  economy.seeds[cropId] = (economy.seeds[cropId] ?? 0) + 1;
  return true;
}

/** Buy one bag of compost. Returns true when the purchase went through. */
export function buyCompost(economy) {
  if (economy.coins < COMPOST_COST) return false;
  economy.coins -= COMPOST_COST;
  economy.spentTotal += COMPOST_COST;
  economy.compost += 1;
  return true;
}

/** Spend one seed from the store (planting). Returns true when one was held. */
export function spendSeed(economy, cropId) {
  if ((economy.seeds[cropId] ?? 0) <= 0) return false;
  economy.seeds[cropId] -= 1;
  return true;
}

/** Spend one bag of compost. Returns true when one was held. */
export function spendCompost(economy) {
  if (economy.compost <= 0) return false;
  economy.compost -= 1;
  return true;
}

/** Add a harvested crop to the basket. */
export function addHarvest(economy, cropId) {
  economy.harvest[cropId] = (economy.harvest[cropId] ?? 0) + 1;
}

/**
 * Sell the whole basket at today's prices. Returns the coins earned.
 */
export function sellAll(economy, day) {
  const value = basketValue(economy, day);
  if (value <= 0) return 0;
  economy.coins += value;
  economy.earnedTotal += value;
  economy.harvest = {};
  return value;
}

/** Shop catalogue rows for the shop panel: crop + price + season note. */
export function shopRows() {
  return CROPS.map((crop) => ({
    id: crop.id,
    name: crop.name,
    emoji: crop.emoji,
    price: crop.seedPrice,
    days: crop.days,
    sell: crop.sellPrice,
    blurb: crop.blurb,
  }));
}

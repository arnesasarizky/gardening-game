// shots.js — deterministic screenshot presets for TUMBUH. Each preset stages
// the garden into one of the four required shots with a seeded layout, so the
// screenshots are real renders of the game's own code in a known-good state.
// ?shot=cover|shop|harvest|summary in the page URL picks one.

import { CROPS } from './crops.js';

/** Seeded random: mulberry32, so a preset is identical every run. */
export function seededRng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CROP_ORDER = ['wortel', 'stroberi', 'tomat', 'cabai', 'kubis', 'labu', 'bunga'];

/**
 * Stage the game state for a screenshot. Mutates `state` (beds, economy,
 * day, tool, overlays) and returns a short label for the shot.
 */
export function applyShotPreset(state, name) {
  const rng = seededRng(20261202);
  const setBed = (i, cropId, progress, moisture, weed = false) => {
    const bed = state.beds[i];
    bed.cropId = cropId;
    bed.progress = progress;
    bed.moisture = moisture;
    bed.weed = weed;
    bed.fertilized = progress > 0.5 && rng() < 0.4;
    bed.justWatered = 0;
  };
  if (name === 'cover') {
    // Mid-game: beds at sprout, leafy, flowering and ripe stages; can in hand.
    state.day = 9;
    state.tool = 'water';
    state.selectedCrop = null;
    state.water = 7;
    state.economy.coins = 128;
    state.economy.seeds = { wortel: 4, stroberi: 2, tomat: 3, cabai: 1, kubis: 2, labu: 1, bunga: 2 };
    state.economy.harvest = { wortel: 3, stroberi: 2, tomat: 1 };
    state.economy.earnedTotal = 86;
    const stages = [0.12, 0.45, 0.8, 1, 0.3, 0.62, 0.95, 0.2, 0.55, 1, 0.4, 0.75, 1, 0.15, 0.5, 0.9, 0.35, 0.7, 1, 0.25];
    for (let i = 0; i < 20; i++) {
      setBed(i, CROP_ORDER[i % CROP_ORDER.length], stages[i], i % 3 === 0 ? 0.85 : 0.45, i === 6);
    }
    state.mouse = { x: 560, y: 300 };
    state.hoverBed = 7;
    state.seasonBanner = { name: 'Panas', icon: '☀️', until: 30 };
    return 'cover — mid-game garden, can in hand';
  }
  if (name === 'shop') {
    // Seed shop open over a young garden.
    state.day = 4;
    state.tool = 'seed';
    state.selectedCrop = 'stroberi';
    state.water = 10;
    state.economy.coins = 96;
    state.economy.seeds = { wortel: 2, stroberi: 1, tomat: 0, cabai: 0, kubis: 0, labu: 0, bunga: 1 };
    state.economy.harvest = {};
    for (let i = 0; i < 20; i++) {
      if (i < 6) setBed(i, CROP_ORDER[i % 3], 0.15 + i * 0.08, 0.6);
      else {
        state.beds[i].cropId = null;
        state.beds[i].progress = 0;
        state.beds[i].moisture = 0.35;
      }
    }
    state.shopOpen = true;
    return 'shop — seed shop open';
  }
  if (name === 'harvest') {
    // Harvest moment: many ripe beds, coins popping, baskets full.
    state.day = 12;
    state.tool = 'hand';
    state.selectedCrop = null;
    state.water = 4;
    state.economy.coins = 214;
    state.economy.seeds = { wortel: 1, stroberi: 2, tomat: 1, cabai: 2, kubis: 1, labu: 0, bunga: 1 };
    state.economy.harvest = { wortel: 5, stroberi: 4, tomat: 3, cabai: 4, kubis: 2, labu: 2, bunga: 3 };
    state.economy.earnedTotal = 312;
    for (let i = 0; i < 20; i++) {
      const ripe = i % 4 !== 3;
      setBed(i, CROP_ORDER[(i * 2) % CROP_ORDER.length], ripe ? 1 : 0.55, 0.7);
    }
    state.mouse = { x: 700, y: 260 };
    state.hoverBed = 9;
    return 'harvest — ripe beds, full baskets';
  }
  if (name === 'summary') {
    // Day-end summary on a season change.
    state.day = 15;
    state.tool = 'water';
    state.selectedCrop = null;
    state.water = 6;
    state.economy.coins = 167;
    state.economy.seeds = { wortel: 2, stroberi: 1, tomat: 2, cabai: 1, kubis: 3, labu: 2, bunga: 1 };
    state.economy.harvest = { wortel: 2, kubis: 1 };
    state.economy.earnedTotal = 154;
    for (let i = 0; i < 20; i++) {
      setBed(i, CROP_ORDER[i % CROP_ORDER.length], [0.4, 0.7, 1, 0.25][i % 4], 0.5, i === 11);
    }
    state.summary = {
      day: 14,
      grew: 9,
      ripened: 4,
      weeds: 2,
      dried: 3,
      coins: 167,
      earnedTotal: 154,
      seasonChanged: true,
      newSeason: { name: 'Gugur', icon: '🍂', tip: 'Kubis & Labu ×2' },
      seasonName: 'Panas',
      daysLeft: 0,
      dayInSeason: 7,
    };
    return 'summary — day-end, season change';
  }
  return 'unknown preset';
}

/** The four shot names, in dossier order (cover first). */
export const SHOT_NAMES = ['cover', 'shop', 'harvest', 'summary'];

/** File names for the screenshots, cover first by name. */
export const SHOT_FILES = ['1-cover.jpg', '2-shop.jpg', '3-harvest.jpg', '4-summary.jpg'];

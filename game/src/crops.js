// crops.js — the crop catalogue of TUMBUH. Each crop is one row of the game's
// central choice: cheap and fast now, or slow and rich, or tuned to the season
// that rewards it. Every number here is shown to the player in the shop and
// the seed bar, so the choice is always legible.

export const CROPS = [
  {
    id: 'wortel',
    name: 'Wortel',
    emoji: '🥕',
    colour: '#e8722a',
    leaf: '#4e9a3d',
    days: 2,
    seedPrice: 3,
    sellPrice: 9,
    waterNeed: 1,
    season: 'semi',
    blurb: 'Cepat & murah',
  },
  {
    id: 'stroberi',
    name: 'Stroberi',
    emoji: '🍓',
    colour: '#e8354f',
    leaf: '#3f8f3a',
    days: 3,
    seedPrice: 5,
    sellPrice: 16,
    waterNeed: 2,
    season: 'semi',
    blurb: 'Manis di Semi',
  },
  {
    id: 'tomat',
    name: 'Tomat',
    emoji: '🍅',
    colour: '#d9382b',
    leaf: '#4a8c3f',
    days: 3,
    seedPrice: 5,
    sellPrice: 15,
    waterNeed: 2,
    season: 'panas',
    blurb: 'Suka Panas',
  },
  {
    id: 'cabai',
    name: 'Cabai',
    emoji: '🌶️',
    colour: '#c22e1f',
    leaf: '#2f7d33',
    days: 3,
    seedPrice: 6,
    sellPrice: 19,
    waterNeed: 2,
    season: 'panas',
    blurb: 'Pedas ×2',
  },
  {
    id: 'kubis',
    name: 'Kubis',
    emoji: '🥬',
    colour: '#7fb069',
    leaf: '#5a8f4e',
    days: 4,
    seedPrice: 7,
    sellPrice: 24,
    waterNeed: 2,
    season: 'gugur',
    blurb: 'Kuat di Gugur',
  },
  {
    id: 'labu',
    name: 'Labu',
    emoji: '🎃',
    colour: '#e8862a',
    leaf: '#3e7d2e',
    days: 4,
    seedPrice: 8,
    sellPrice: 28,
    waterNeed: 3,
    season: 'gugur',
    blurb: 'Paling kaya',
  },
  {
    id: 'bunga',
    name: 'Bunga',
    emoji: '🌻',
    colour: '#f2b705',
    leaf: '#4a7d33',
    days: 3,
    seedPrice: 6,
    sellPrice: 18,
    waterNeed: 1,
    season: 'dingin',
    blurb: 'Tahan Dingin',
  },
];

/** Look a crop up by id. */
export function cropById(id) {
  return CROPS.find((c) => c.id === id) ?? null;
}

/** Yield multiplier for planting a crop in a given season id. */
export function seasonMultiplier(crop, seasonId) {
  if (crop.season === seasonId) return 2;
  // Off-season crops still grow, just slower and poorer.
  const offSeason = {
    wortel: 'dingin',
    stroberi: 'dingin',
    tomat: 'dingin',
    cabai: 'dingin',
    kubis: 'panas',
    labu: 'panas',
    bunga: 'panas',
  };
  return offSeason[crop.id] === seasonId ? 0.5 : 1;
}

/** Coins a ripe bed pays when harvested in the current season. */
export function harvestValue(crop, seasonId) {
  return Math.round(crop.sellPrice * seasonMultiplier(crop, seasonId));
}

/** Growth stages: 0 sprout, 1 leafy, 2 flowering, 3 ripe. */
export const STAGE_NAMES = ['Tunas', 'Daun', 'Berbunga', 'Siap panen'];

/** Stage (0-3) from a bed's 0..1 growth progress. */
export function stageOf(progress) {
  if (progress >= 1) return 3;
  if (progress >= 0.66) return 2;
  if (progress >= 0.33) return 1;
  return 0;
}

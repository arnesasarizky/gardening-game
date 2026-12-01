// config.js — TUMBUH: Kebun Empat Musim. Static tuning for the whole garden game.
// One place for sizes, palette, economy and key bindings so every other file
// reads the same numbers. Nothing here touches the network or the DOM.

export const GAME_TITLE = 'TUMBUH — Kebun Empat Musim';
export const GAME_SUBTITLE = 'Tanam, siram, panen — empat musim, satu kebun.';

export const CANVAS_W = 1280;
export const CANVAS_H = 800;

// Bed grid: 5 columns x 4 rows of planting beds.
export const GRID_COLS = 5;
export const GRID_ROWS = 4;
export const BED_W = 150;
export const BED_H = 86;
export const BED_GAP_X = 18;
export const BED_GAP_Y = 16;
export const GRID_X = (CANVAS_W - (GRID_COLS * BED_W + (GRID_COLS - 1) * BED_GAP_X)) / 2;
export const GRID_Y = 118;

// Season length in days; the year cycles through all four seasons.
export const DAYS_PER_SEASON = 7;
export const SEASON_COUNT = 4;

// Watering can capacity and effect.
export const CAN_MAX = 10;
export const WATER_PER_USE = 1;
export const MOISTURE_PER_WATER = 0.45;
export const MOISTURE_DECAY_PER_DAY = 0.35;
export const WET_GROWTH_BONUS = 1.6;
export const DRY_GROWTH_FACTOR = 0.25;

// Fertiliser (compost): cost and effect.
export const COMPOST_COST = 8;
export const COMPOST_GROWTH = 0.5;

// Weeds: chance a bed gains a weed at day end, and the growth penalty.
export const WEED_CHANCE_PER_DAY = 0.12;
export const WEED_GROWTH_FACTOR = 0.5;

// Starting economy.
export const START_COINS = 40;
export const START_SEEDS = { wortel: 3, stroberi: 2, tomat: 2 };
export const GOAL_COINS = 500;

// Palette: warm soil browns + leaf greens, sky tint shifts per season.
export const PALETTE = {
  skyTop: '#bfe3ff',
  skyBottom: '#eaf7e2',
  soilDry: '#b98a5a',
  soilWet: '#7a5230',
  soilEdge: '#6b4a2c',
  bedGrass: '#7fb069',
  panel: '#fff8e7',
  panelEdge: '#c9a86a',
  ink: '#3b2a1a',
  inkSoft: '#6d543a',
  gold: '#f2b705',
  waterBlue: '#3fa7d6',
  ripeGlow: '#ffd23f',
};

// Season look: name, sky tint, ground tint, banner colour.
export const SEASON_STYLE = [
  { sky: '#ffd9e8', ground: '#a8d08d', accent: '#e56b9a' }, // Semi (spring)
  { sky: '#ffe9a8', ground: '#8fbf5a', accent: '#e8a100' }, // Panas (summer)
  { sky: '#ffc98a', ground: '#c98f4e', accent: '#d2691e' }, // Gugur (autumn)
  { sky: '#cfe4f7', ground: '#b9c4a8', accent: '#5b8dc9' }, // Dingin (winter)
];

// Keyboard bindings.
export const KEYS = {
  pause: 'p',
  restart: 'r',
  endDay: ' ',
  shop: 'b',
  sellAll: 'v',
  waterTool: 'w',
  handTool: 'h',
  compostTool: 'c',
  refill: 'e',
};

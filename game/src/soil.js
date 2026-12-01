// soil.js — beds, soil moisture and the day-end growth step. Moisture is the
// game's memory: water poured today is still in the soil tomorrow, wet soil
// grows faster, dry soil stalls, and a weed left alone chokes its bed.

import {
  GRID_COLS, GRID_ROWS, MOISTURE_DECAY_PER_DAY, MOISTURE_PER_WATER,
  WATER_PER_USE, WEED_CHANCE_PER_DAY, WEED_GROWTH_FACTOR,
  WET_GROWTH_BONUS, DRY_GROWTH_FACTOR, COMPOST_COST, COMPOST_GROWTH,
} from './config.js';
import { cropById, seasonMultiplier, stageOf } from './crops.js';

/** A fresh empty bed. */
export function emptyBed() {
  return {
    cropId: null,
    progress: 0,
    moisture: 0.35,
    weed: false,
    fertilized: false,
    justWatered: 0,
  };
}

/** A fresh garden: GRID_ROWS x GRID_COLS empty beds. */
export function newGarden() {
  const beds = [];
  for (let i = 0; i < GRID_COLS * GRID_ROWS; i++) beds.push(emptyBed());
  return beds;
}

/** Bed index from grid coordinates, or -1 when outside the grid. */
export function bedIndexAt(col, row) {
  if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return -1;
  return row * GRID_COLS + col;
}

/** True when a bed holds a crop that is ripe (stage 3, fully grown). */
export function isRipe(bed) {
  return bed.cropId !== null && bed.progress >= 1;
}

/** True when a bed holds a growing crop. */
export function isPlanted(bed) {
  return bed.cropId !== null;
}

/**
 * Plant a seed in an empty bed. Returns true when the seed was planted
 * (the caller owns the inventory count).
 */
export function plantSeed(bed, cropId) {
  if (bed.cropId !== null) return false;
  bed.cropId = cropId;
  bed.progress = 0;
  bed.weed = false;
  bed.fertilized = false;
  return true;
}

/**
 * Water a bed from the can. Returns the water spent (0 when the bed is
 * already soaked or the can is empty).
 */
export function waterBed(bed, canWater) {
  if (canWater < WATER_PER_USE) return 0;
  if (bed.moisture >= 0.95) return 0;
  bed.moisture = Math.min(1, bed.moisture + MOISTURE_PER_WATER);
  bed.justWatered = 1;
  return WATER_PER_USE;
}

/** Spread compost on a planted bed: instant half-stage of growth. */
export function compostBed(bed) {
  if (bed.cropId === null || bed.progress >= 1) return false;
  bed.progress = Math.min(1, bed.progress + COMPOST_GROWTH);
  bed.fertilized = true;
  return true;
}

/** Clear a weed by hand. Returns true when a weed was cleared. */
export function clearWeed(bed) {
  if (!bed.weed) return false;
  bed.weed = false;
  return true;
}

/** Harvest a ripe bed. Returns the crop id, or null when nothing is ripe. */
export function harvestBed(bed) {
  if (!isRipe(bed)) return null;
  const cropId = bed.cropId;
  bed.cropId = null;
  bed.progress = 0;
  bed.fertilized = false;
  return cropId;
}

/** Daily growth rate for one bed, from moisture, weeds and the season. */
export function growthRate(bed, seasonId) {
  const crop = cropById(bed.cropId);
  if (!crop) return 0;
  let rate = 1 / crop.days;
  if (bed.moisture >= 0.5) rate *= WET_GROWTH_BONUS;
  else if (bed.moisture < 0.2) rate *= DRY_GROWTH_FACTOR;
  if (bed.weed) rate *= WEED_GROWTH_FACTOR;
  rate *= seasonMultiplier(crop, seasonId) >= 2 ? 1 : 1;
  return rate;
}

/**
 * Advance every bed by one day. Returns a report of what grew, what
 * ripened and where weeds appeared, for the day summary screen.
 * `rng` is a function returning [0,1) so screenshots can seed it.
 */
export function advanceDay(beds, seasonId, rng) {
  const report = { grew: 0, ripened: 0, weeds: 0, dried: 0 };
  for (const bed of beds) {
    bed.justWatered = 0;
    if (bed.cropId === null) {
      bed.moisture = Math.max(0, bed.moisture - MOISTURE_DECAY_PER_DAY * 0.5);
      continue;
    }
    const before = stageOf(bed.progress);
    bed.progress = Math.min(1, bed.progress + growthRate(bed, seasonId));
    if (bed.progress > 0 && bed.progress < 1) report.grew++;
    if (before < 3 && stageOf(bed.progress) === 3) report.ripened++;
    bed.moisture = Math.max(0, bed.moisture - MOISTURE_DECAY_PER_DAY);
    if (bed.moisture < 0.2) report.dried++;
    if (!bed.weed && rng() < WEED_CHANCE_PER_DAY) {
      bed.weed = true;
      report.weeds++;
    }
  }
  return report;
}

/** Compost price, exported for the shop and HUD. */
export { COMPOST_COST };

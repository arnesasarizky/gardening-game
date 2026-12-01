// main.js — TUMBUH's game controller: state, the frame loop, and every click
// and key. One rule in ten seconds: click a bed to plant, water it with the
// can, harvest when ripe, sell for coins, buy more seeds.

import { CANVAS_W, CANVAS_H, CAN_MAX, START_COINS, START_SEEDS, COMPOST_COST } from './config.js';
import { CROPS, cropById, harvestValue } from './crops.js';
import { seasonOfDay, seasonIndexOfDay, seasonChangesTomorrow, dayInSeason, daysLeftInSeason, SEASONS } from './seasons.js';
import {
  newGarden, plantSeed, waterBed, compostBed, clearWeed, harvestBed,
  advanceDay, isRipe, isPlanted, bedIndexAt,
} from './soil.js';
import {
  newEconomy, buySeed, buyCompost, spendSeed, spendCompost, addHarvest,
  sellAll, basketValue, harvestCount,
} from './shop.js';
import {
  drawBackground, drawBed, drawWell, drawToolCursor, bedAtPoint, bedRect,
} from './render.js';
import {
  uiRects, seedSlotRects, harvestSlotRects, shopRowRects,
  drawTopBar, drawBottomBar, drawControls, drawSeasonBanner,
  drawShop, drawSummary, drawTitle, drawPause, drawToast,
} from './hud.js';
import { attachInput, hitRect } from './input.js';
import {
  newParticles, spawnDroplets, spawnCoins, spawnSparkles, spawnFloatText,
  updateParticles, drawParticles,
} from './particles.js';
import {
  ensureAudio, soundPlant, soundWater, soundHarvest, soundCoin,
  soundDayEnd, soundError, soundSeason, soundClick, toggleMute,
} from './audio.js';
import { applyShotPreset } from './shots.js';

/** Fresh game state. */
export function newState() {
  return {
    screen: 'title', // title | play | paused
    day: 1,
    water: CAN_MAX,
    beds: newGarden(),
    economy: newEconomy(START_COINS, START_SEEDS),
    tool: 'seed',
    selectedCrop: 'wortel',
    shopOpen: false,
    summary: null,
    seasonBanner: null,
    particles: newParticles(),
    mouse: null,
    hoverBed: -1,
    toast: null,
    toastUntil: 0,
    basketValue: 0,
    won: false,
  };
}

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;

const state = newState();

// Screenshot preset from the URL: ?shot=cover|shop|harvest|summary
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
if (shotName) {
  state.screen = 'play';
  applyShotPreset(state, shotName);
  state.basketValue = basketValue(state.economy, state.day);
  // Harvest shot: burst of coins over a ripe bed for the camera.
  if (shotName === 'harvest') {
    const c = bedRect(9);
    spawnCoins(state.particles, c.x + c.w / 2, c.y + 20, 8);
    spawnFloatText(state.particles, c.x + c.w / 2, c.y - 6, '+19 🪙');
    const c2 = bedRect(4);
    spawnCoins(state.particles, c2.x + c2.w / 2, c2.y + 20, 6);
    spawnFloatText(state.particles, c2.x + c2.w / 2, c2.y - 6, '+28 🪙');
  }
  if (shotName === 'cover') {
    const c = bedRect(7);
    spawnDroplets(state.particles, c.x + c.w / 2, c.y + 10);
  }
  // Screenshot presets re-arm their particles every frame so the shot
  // still shows droplets / coins when the photo is taken seconds later.
  state.shotKind = shotName;
}

function showToast(text, seconds = 2.2) {
  state.toast = text;
  state.toastUntil = performance.now() / 1000 + seconds;
}

function refreshBasket() {
  state.basketValue = basketValue(state.economy, state.day);
}

/** Apply the current tool to a bed. */
function useToolOnBed(index) {
  const bed = state.beds[index];
  const centre = bedRect(index);
  const cx = centre.x + centre.w / 2;
  const cy = centre.y + centre.h / 2;
  if (state.tool === 'seed') {
    const crop = cropById(state.selectedCrop);
    if (!crop) return;
    if (bed.cropId !== null) {
      showToast('Bedeng sudah ditanami');
      soundError();
      return;
    }
    if (!spendSeed(state.economy, crop.id)) {
      showToast(`Tidak ada benih ${crop.name} — beli di Toko [B]`);
      soundError();
      return;
    }
    plantSeed(bed, crop.id);
    spawnSparkles(state.particles, cx, cy, 6);
    soundPlant();
    return;
  }
  if (state.tool === 'water') {
    if (bed.cropId === null && bed.moisture >= 0.95) {
      showToast('Tanah sudah basah');
      return;
    }
    const spent = waterBed(bed, state.water);
    if (spent === 0) {
      if (state.water < 1) {
        showToast('Kaleng kosong — isi di Sumur [E]');
        soundError();
      }
      return;
    }
    state.water -= spent;
    spawnDroplets(state.particles, cx, cy);
    soundWater();
    return;
  }
  if (state.tool === 'hand') {
    if (bed.weed) {
      clearWeed(bed);
      showToast('Gulma dicabut 🌿');
      soundClick();
      return;
    }
    if (isRipe(bed)) {
      const cropId = harvestBed(bed);
      const crop = cropById(cropId);
      const value = harvestValue(crop, seasonOfDay(state.day).id);
      addHarvest(state.economy, cropId);
      spawnCoins(state.particles, cx, cy, 6);
      spawnFloatText(state.particles, cx, cy - 10, `+${value} 🪙`);
      refreshBasket();
      soundHarvest();
      return;
    }
    if (isPlanted(bed)) {
      showToast('Belum matang — tunggu sehari lagi');
      soundError();
      return;
    }
    showToast('Bedeng kosong — pilih benih lalu tanam');
    return;
  }
  if (state.tool === 'compost') {
    if (!isPlanted(bed)) {
      showToast('Kompos hanya untuk tanaman');
      soundError();
      return;
    }
    if (bed.progress >= 1) {
      showToast('Sudah matang, tidak perlu kompos');
      return;
    }
    if (!spendCompost(state.economy)) {
      showToast('Kompos habis — beli di Toko [B]');
      soundError();
      return;
    }
    compostBed(bed);
    spawnSparkles(state.particles, cx, cy, 10);
    showToast('Kompos! Tumbuh setengah tahap 🌿');
    soundPlant();
  }
}

/** End the day: grow crops, dry soil, maybe weeds, maybe a new season. */
function endDay() {
  const seasonId = seasonOfDay(state.day).id;
  const changesSeason = seasonChangesTomorrow(state.day);
  const report = advanceDay(state.beds, seasonId, Math.random);
  state.day += 1;
  state.water = CAN_MAX;
  refreshBasket();
  const newSeason = seasonOfDay(state.day);
  state.summary = {
    day: state.day - 1,
    grew: report.grew,
    ripened: report.ripened,
    weeds: report.weeds,
    dried: report.dried,
    coins: state.economy.coins,
    earnedTotal: state.economy.earnedTotal,
    seasonChanged: changesSeason,
    newSeason,
    seasonName: newSeason.name,
    daysLeft: daysLeftInSeason(state.day),
    dayInSeason: dayInSeason(state.day),
  };
  if (changesSeason) {
    state.seasonBanner = { name: newSeason.name, icon: newSeason.icon, until: 3 };
    soundSeason();
  } else {
    soundDayEnd();
  }
  if (state.economy.coins >= 500 && !state.won) {
    state.won = true;
    showToast('🎉 PANEN RAYA! 500 koin tercapai — kebunmu juara!', 5);
  }
}

function refillWater() {
  if (state.water >= CAN_MAX) {
    showToast('Kaleng sudah penuh');
    return;
  }
  state.water = CAN_MAX;
  soundWater();
  showToast('Kaleng terisi penuh 💧');
}

function openShop() {
  state.shopOpen = true;
  soundClick();
}

function closeShop() {
  state.shopOpen = false;
  soundClick();
}

function sellBasket() {
  const earned = sellAll(state.economy, state.day);
  refreshBasket();
  if (earned > 0) {
    soundCoin();
    showToast(`Panen terjual: +${earned} 🪙`);
  } else {
    showToast('Keranjang panen masih kosong');
    soundError();
  }
}

/** Click handling, in priority order: overlays, then controls, then beds. */
function onClick(pos) {
  ensureAudio();
  const rects = uiRects();
  if (state.screen === 'title') {
    if (hitRect(pos.x, pos.y, rects.titleStart)) {
      state.screen = 'play';
      soundClick();
    }
    return;
  }
  if (state.screen === 'paused') return;
  if (state.summary) {
    state.summary = null;
    soundClick();
    return;
  }
  if (state.shopOpen) {
    // Compost buy row.
    const panel = rects.shopPanel;
    const compostRow = { x: panel.x + 24, y: panel.y + 96 + CROPS.length * 46 + 12, w: panel.w - 48, h: 40 };
    if (hitRect(pos.x, pos.y, compostRow)) {
      if (buyCompost(state.economy)) {
        soundCoin();
        showToast('Kompos dibeli 🌿');
      } else {
        showToast('Koin tidak cukup untuk kompos');
        soundError();
      }
      return;
    }
    const rows = shopRowRects();
    for (let i = 0; i < rows.length; i++) {
      if (hitRect(pos.x, pos.y, rows[i])) {
        const crop = CROPS[i];
        if (buySeed(state.economy, crop.id)) {
          soundCoin();
          showToast(`Benih ${crop.name} dibeli 🌱`);
        } else {
          showToast('Koin tidak cukup!');
          soundError();
        }
        return;
      }
    }
    // Click outside the panel closes the shop.
    if (!hitRect(pos.x, pos.y, panel)) closeShop();
    return;
  }
  // Seed slots.
  const slots = seedSlotRects();
  for (let i = 0; i < slots.length; i++) {
    if (hitRect(pos.x, pos.y, slots[i])) {
      state.tool = 'seed';
      state.selectedCrop = CROPS[i].id;
      soundClick();
      return;
    }
  }
  // Tool buttons.
  if (hitRect(pos.x, pos.y, rects.toolWater)) {
    state.tool = 'water';
    soundClick();
    return;
  }
  if (hitRect(pos.x, pos.y, rects.toolHand)) {
    state.tool = 'hand';
    soundClick();
    return;
  }
  if (hitRect(pos.x, pos.y, rects.toolCompost)) {
    state.tool = 'compost';
    soundClick();
    return;
  }
  // Well, shop, sell, end day.
  if (hitRect(pos.x, pos.y, rects.well)) {
    refillWater();
    return;
  }
  if (hitRect(pos.x, pos.y, rects.shopButton)) {
    openShop();
    return;
  }
  if (hitRect(pos.x, pos.y, rects.sellButton)) {
    sellBasket();
    return;
  }
  if (hitRect(pos.x, pos.y, rects.endDayButton)) {
    endDay();
    return;
  }
  // Beds.
  const bedIndex = bedAtPoint(pos.x, pos.y);
  if (bedIndex >= 0) {
    useToolOnBed(bedIndex);
  }
}

function onKey(action) {
  ensureAudio();
  if (action === 'pause') {
    if (state.screen === 'play') state.screen = 'paused';
    else if (state.screen === 'paused') state.screen = 'play';
    return;
  }
  if (action === 'restart') {
    const fresh = newState();
    Object.assign(state, fresh, { screen: 'play' });
    refreshBasket();
    showToast('Kebun baru dimulai 🌱');
    return;
  }
  if (state.screen !== 'play') {
    if (action === 'confirm' && state.screen === 'title') state.screen = 'play';
    return;
  }
  if (action === 'escape') {
    if (state.shopOpen) closeShop();
    else if (state.summary) state.summary = null;
    return;
  }
  if (action === 'confirm' && state.summary) {
    state.summary = null;
    return;
  }
  if (state.summary) return;
  if (action === 'endDay') endDay();
  else if (action === 'shop') (state.shopOpen ? closeShop() : openShop());
  else if (action === 'sellAll') sellBasket();
  else if (action === 'refill') refillWater();
  else if (action === 'tool-water') state.tool = 'water';
  else if (action === 'tool-hand') state.tool = 'hand';
  else if (action === 'tool-compost') state.tool = 'compost';
  else if (action === 'mute') toggleMute();
  else if (action.startsWith('seed-')) {
    const i = Number(action.slice(5));
    if (CROPS[i]) {
      state.tool = 'seed';
      state.selectedCrop = CROPS[i].id;
    }
  }
}

function onMove(pos) {
  state.mouse = pos;
  state.hoverBed = bedAtPoint(pos.x, pos.y);
}

attachInput(canvas, { click: onClick, key: onKey, move: onMove });

// Frame loop.
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  updateParticles(state.particles, dt);
  // Screenshot presets keep their signature particles alive for the camera.
  if (state.shotKind === 'harvest' && state.particles.length === 0) {
    const c = bedRect(9);
    spawnCoins(state.particles, c.x + c.w / 2, c.y + 20, 8);
    spawnFloatText(state.particles, c.x + c.w / 2, c.y - 6, '+19 🪙');
  }
  if (state.shotKind === 'cover' && !state.particles.some((p) => p.kind === 'drop')) {
    const c = bedRect(7);
    spawnDroplets(state.particles, c.x + c.w / 2, c.y + 10);
  }
  if (state.seasonBanner) {
    state.seasonBanner.until -= dt;
    if (state.seasonBanner.until <= 0) state.seasonBanner = null;
  }
  if (state.toast && now / 1000 > state.toastUntil) state.toast = null;

  drawBackground(ctx, state.day);
  state.beds.forEach((bed, i) => drawBed(ctx, bed, i, state.hoverBed === i && state.screen === 'play'));
  drawWell(ctx, uiRects().well, state.mouse && hitRect(state.mouse.x, state.mouse.y, uiRects().well));
  drawParticles(ctx, state.particles);
  drawTopBar(ctx, state);
  drawBottomBar(ctx, state);
  drawControls(ctx, state);
  if (state.seasonBanner) {
    drawSeasonBanner(ctx, state.seasonBanner.name, state.seasonBanner.icon);
  }
  if (state.screen === 'play' && !state.shopOpen && !state.summary) {
    const crop = state.tool === 'seed' ? cropById(state.selectedCrop) : null;
    drawToolCursor(ctx, state.tool, crop, state.mouse);
  }
  drawToast(ctx, state.toast);
  if (state.shopOpen) drawShop(ctx, state);
  if (state.summary) drawSummary(ctx, state.summary);
  if (state.screen === 'title') drawTitle(ctx);
  if (state.screen === 'paused') drawPause(ctx);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test hook: the play-test driver reads state and drives actions through
// the same handlers the player uses. No network, no side effects.
window.__TUMBUH__ = {
  state,
  click: onClick,
  key: onKey,
  endDay,
  useToolOnBed,
  bedAtPoint,
};

// hud.js — every panel around the garden: the top bar with coins and the
// season calendar, the seed inventory, the harvest baskets, the tool buttons,
// the shop, the day summary and the title screen. One art style throughout:
// warm cream panels, brown ink, big readable numbers.

import {
  CANVAS_W, CANVAS_H, PALETTE, DAYS_PER_SEASON, SEASON_COUNT, GOAL_COINS,
} from './config.js';
import { CROPS, harvestValue } from './crops.js';
import { SEASONS, seasonIndexOfDay, dayInSeason, daysLeftInSeason } from './seasons.js';
import { roundRect } from './render.js';

/** Layout of the clickable UI pieces, shared with main.js hit-testing. */
export function uiRects() {
  return {
    shopButton: { x: CANVAS_W - 300, y: CANVAS_H - 118, w: 120, h: 44 },
    sellButton: { x: CANVAS_W - 168, y: CANVAS_H - 118, w: 148, h: 44 },
    endDayButton: { x: CANVAS_W - 300, y: CANVAS_H - 64, w: 280, h: 48 },
    well: { x: 1090, y: 120, w: 150, h: 70 },
    toolWater: { x: 24, y: 612, w: 72, h: 48 },
    toolHand: { x: 104, y: 612, w: 72, h: 48 },
    toolCompost: { x: 184, y: 612, w: 72, h: 48 },
    shopPanel: { x: 290, y: 130, w: 700, h: 480 },
    summaryPanel: { x: 340, y: 150, w: 600, h: 440 },
    titleStart: { x: CANVAS_W / 2 - 130, y: 560, w: 260, h: 60 },
  };
}

/** Seed slot rectangles along the bottom bar. */
export function seedSlotRects() {
  const rects = [];
  const x0 = 290;
  for (let i = 0; i < CROPS.length; i++) {
    rects.push({ x: x0 + i * 78, y: CANVAS_H - 120, w: 70, h: 56 });
  }
  return rects;
}

/** Harvest basket slot rectangles along the bottom bar. */
export function harvestSlotRects() {
  const rects = [];
  const x0 = 290;
  for (let i = 0; i < CROPS.length; i++) {
    rects.push({ x: x0 + i * 78, y: CANVAS_H - 48, w: 70, h: 42 });
  }
  return rects;
}

/** Shop row rectangles inside the shop panel. */
export function shopRowRects() {
  const panel = uiRects().shopPanel;
  const rects = [];
  for (let i = 0; i < CROPS.length; i++) {
    rects.push({ x: panel.x + 24, y: panel.y + 96 + i * 46, w: panel.w - 48, h: 40 });
  }
  return rects;
}

function panel(ctx, x, y, w, h, fill = PALETTE.panel) {
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
}

/** Top bar: title, coins, day, goal progress and the season calendar strip. */
export function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(59,42,26,0.82)';
  ctx.fillRect(0, 0, CANVAS_W, 104);
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('🌱 TUMBUH', 20, 30);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#ffd9a0';
  ctx.fillText('Kebun Empat Musim', 20, 56);

  // Coins, big and gold.
  ctx.fillStyle = '#f2b705';
  roundRect(ctx, 250, 16, 170, 44, 10);
  ctx.fill();
  ctx.fillStyle = '#3b2a1a';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`🪙 ${state.economy.coins}`, 262, 39);
  ctx.font = '11px sans-serif';
  ctx.fillStyle = '#fff8e7';
  ctx.fillText(`Target ${GOAL_COINS}`, 250, 72);

  // Goal progress bar.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(430, 66, 120, 8);
  ctx.fillStyle = '#7ed957';
  ctx.fillRect(430, 66, 120 * Math.min(1, state.economy.coins / GOAL_COINS), 8);

  // Day + season.
  const season = SEASONS[seasonIndexOfDay(state.day)];
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`Hari ${state.day} · ${season.icon} ${season.name}`, 580, 30);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#ffd9a0';
  ctx.fillText(`${season.tip} · ${daysLeftInSeason(state.day)} hari lagi`, 580, 56);

  drawCalendarStrip(ctx, state.day);
}

/** Season calendar: 4 seasons x 7 day cells, current day highlighted. */
export function drawCalendarStrip(ctx, day) {
  const x0 = 900;
  const y0 = 14;
  const cellW = 16;
  const cellH = 16;
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff8e7';
  ctx.fillText('KALENDER MUSIM', x0, y0 + 4);
  for (let s = 0; s < SEASON_COUNT; s++) {
    const season = SEASONS[s];
    const sy = y0 + 18 + s * 20;
    ctx.fillStyle = s === seasonIndexOfDay(day) ? '#ffd23f' : '#fff8e7';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(season.name, x0, sy + 6);
    for (let d = 0; d < DAYS_PER_SEASON; d++) {
      const cx = x0 + 52 + d * (cellW + 3);
      const thisDay = s * DAYS_PER_SEASON + d + 1;
      const isToday = thisDay === day;
      const isPast = thisDay < day;
      ctx.fillStyle = isToday ? '#ffd23f' : isPast ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.85)';
      roundRect(ctx, cx, sy, cellW, cellH, 4);
      ctx.fill();
      if (isToday) {
        ctx.strokeStyle = '#3b2a1a';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.fillStyle = '#3b2a1a';
      ctx.font = '9px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(d + 1), cx + cellW / 2, sy + cellH / 2 + 0.5);
      ctx.textAlign = 'left';
    }
  }
}

/** Bottom bar: seed inventory (top row) + harvest baskets (bottom row). */
export function drawBottomBar(ctx, state) {
  ctx.fillStyle = 'rgba(59,42,26,0.82)';
  ctx.fillRect(0, CANVAS_H - 140, CANVAS_W, 140);
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('🌰 BENIH (klik pilih, lalu klik bedeng)', 290, CANVAS_H - 130);
  ctx.fillText('🧺 PANEN (klik JUAL untuk jual semua)', 290, CANVAS_H - 56);

  // Seed slots.
  const slots = seedSlotRects();
  CROPS.forEach((crop, i) => {
    const r = slots[i];
    const count = state.economy.seeds[crop.id] ?? 0;
    const selected = state.tool === 'seed' && state.selectedCrop === crop.id;
    ctx.fillStyle = selected ? '#ffd23f' : '#fff8e7';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#b8860b' : PALETTE.panelEdge;
    ctx.lineWidth = selected ? 3 : 2;
    ctx.stroke();
    ctx.font = '22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(crop.emoji, r.x + r.w / 2, r.y + 20);
    ctx.fillStyle = '#3b2a1a';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(crop.name, r.x + r.w / 2, r.y + 40);
    ctx.font = 'bold 11px sans-serif';
    ctx.fillStyle = count > 0 ? '#2f7d33' : '#b0a090';
    ctx.fillText(`×${count}`, r.x + r.w / 2, r.y + 52);
  });

  // Harvest basket slots.
  const baskets = harvestSlotRects();
  CROPS.forEach((crop, i) => {
    const r = baskets[i];
    const count = state.economy.harvest[crop.id] ?? 0;
    ctx.fillStyle = count > 0 ? '#ffe9a8' : 'rgba(255,255,255,0.18)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.font = '18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(crop.emoji, r.x + r.w / 2, r.y + 14);
    ctx.fillStyle = count > 0 ? '#3b2a1a' : 'rgba(255,255,255,0.5)';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(`×${count}`, r.x + r.w / 2, r.y + 32);
  });
}

/** Tool buttons + water can level + shop/sell/end-day buttons. */
export function drawControls(ctx, state) {
  const rects = uiRects();
  // Water can with level.
  const can = { x: 24, y: 540, w: 232, h: 60 };
  panel(ctx, can.x, can.y, can.w, can.h);
  ctx.fillStyle = '#3b2a1a';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🚿 Penyiram', can.x + 12, can.y + 16);
  ctx.fillStyle = '#cfe8f5';
  ctx.fillRect(can.x + 12, can.y + 30, 208, 12);
  ctx.fillStyle = '#3fa7d6';
  ctx.fillRect(can.x + 12, can.y + 30, 208 * (state.water / 10), 12);
  ctx.fillStyle = '#3b2a1a';
  ctx.font = '12px sans-serif';
  ctx.fillText(`Air ${state.water}/10 — klik Sumur / E untuk isi`, can.x + 12, can.y + 56);

  // Tool buttons.
  const tools = [
    { rect: rects.toolWater, label: '💧 Siram', key: 'W', active: state.tool === 'water' },
    { rect: rects.toolHand, label: '✋ Panen', key: 'H', active: state.tool === 'hand' },
    { rect: rects.toolCompost, label: '🌿 Kompos', key: `×${state.economy.compost} · C`, active: state.tool === 'compost' },
  ];
  for (const t of tools) {
    ctx.fillStyle = t.active ? '#ffd23f' : '#fff8e7';
    roundRect(ctx, t.rect.x, t.rect.y, t.rect.w, t.rect.h, 10);
    ctx.fill();
    ctx.strokeStyle = t.active ? '#b8860b' : PALETTE.panelEdge;
    ctx.lineWidth = t.active ? 3 : 2;
    ctx.stroke();
    ctx.fillStyle = '#3b2a1a';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(t.label, t.rect.x + t.rect.w / 2, t.rect.y + 18);
    ctx.font = '10px sans-serif';
    ctx.fillStyle = '#6d543a';
    ctx.fillText(`[${t.key}]`, t.rect.x + t.rect.w / 2, t.rect.y + 35);
  }

  // Shop / sell / end-day buttons.
  const buttons = [
    { rect: rects.shopButton, label: '🛒 TOKO [B]', fill: '#fff8e7' },
    { rect: rects.sellButton, label: `💰 JUAL (+${state.basketValue})`, fill: '#f2b705' },
    { rect: rects.endDayButton, label: '🌙 AKHIRI HARI [Spasi]', fill: '#7ed957' },
  ];
  for (const b of buttons) {
    ctx.fillStyle = b.fill;
    roundRect(ctx, b.rect.x, b.rect.y, b.rect.w, b.rect.h, 12);
    ctx.fill();
    ctx.strokeStyle = '#3b2a1a';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#3b2a1a';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.label, b.rect.x + b.rect.w / 2, b.rect.y + b.rect.h / 2 + 1);
  }
  ctx.textAlign = 'left';
}

/** Season-change banner across the garden. */
export function drawSeasonBanner(ctx, seasonName, icon) {
  ctx.fillStyle = 'rgba(59,42,26,0.85)';
  roundRect(ctx, CANVAS_W / 2 - 260, 116, 520, 54, 14);
  ctx.fill();
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${icon} Musim ${seasonName} tiba!`, CANVAS_W / 2, 144);
  ctx.textAlign = 'left';
}

/** Shop overlay: every crop with price, days, sell value and season note. */
export function drawShop(ctx, state) {
  const p = uiRects().shopPanel;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  panel(ctx, p.x, p.y, p.w, p.h);
  ctx.fillStyle = '#3b2a1a';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('🛒 Toko Benih — klik untuk beli', p.x + 24, p.y + 34);
  ctx.font = '14px sans-serif';
  ctx.fillStyle = '#6d543a';
  ctx.fillText(`Koinmu: 🪙 ${state.economy.coins}   ·   Kompos 🌿 ${state.economy.compost} (beli: 8 koin, tombol bawah)`, p.x + 24, p.y + 62);
  ctx.font = 'bold 13px sans-serif';
  ctx.fillStyle = '#3b2a1a';
  ctx.fillText('Tanaman', p.x + 24, p.y + 88);
  ctx.fillText('Harga', p.x + 300, p.y + 88);
  ctx.fillText('Panen', p.x + 380, p.y + 88);
  ctx.fillText('Musim bonus', p.x + 470, p.y + 88);
  const rows = shopRowRects();
  CROPS.forEach((crop, i) => {
    const r = rows[i];
    const afford = state.economy.coins >= crop.seedPrice;
    ctx.fillStyle = i % 2 ? '#f7ecd2' : '#fff8e7';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(crop.emoji, r.x + 10, r.y + r.h / 2 + 1);
    ctx.fillStyle = '#3b2a1a';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(crop.name, r.x + 44, r.y + r.h / 2 + 1);
    ctx.font = '12px sans-serif';
    ctx.fillStyle = '#6d543a';
    ctx.fillText(`${crop.days} hari · ${crop.blurb}`, r.x + 150, r.y + r.h / 2 + 1);
    ctx.font = 'bold 15px sans-serif';
    ctx.fillStyle = afford ? '#2f7d33' : '#c0392b';
    ctx.fillText(`${crop.seedPrice} 🪙`, r.x + 276, r.y + r.h / 2 + 1);
    ctx.fillStyle = '#3b2a1a';
    ctx.fillText(`${crop.sellPrice} 🪙`, r.x + 356, r.y + r.h / 2 + 1);
    ctx.font = '12px sans-serif';
    ctx.fillText(`×2 di ${crop.season === 'semi' ? 'Semi' : crop.season === 'panas' ? 'Panas' : crop.season === 'gugur' ? 'Gugur' : 'Dingin'}`, r.x + 446, r.y + r.h / 2 + 1);
    ctx.fillStyle = '#6d543a';
    ctx.fillText(`punya ×${state.economy.seeds[crop.id] ?? 0}`, r.x + 560, r.y + r.h / 2 + 1);
  });
  // Compost buy row + close hint.
  const cy = p.y + 96 + CROPS.length * 46 + 12;
  ctx.fillStyle = '#e8d5a8';
  roundRect(ctx, p.x + 24, cy, p.w - 48, 40, 8);
  ctx.fill();
  ctx.fillStyle = '#3b2a1a';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🌿 Kompos — 8 🪙 (klik di sini untuk beli, pakai tombol C di kebun)', p.x + 40, cy + 21);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#6d543a';
  ctx.fillText('Tutup toko: klik di luar panel / tekan B / Esc', p.x + 24, p.y + p.h - 18);
  ctx.textAlign = 'left';
}

/** Day-end summary overlay: growth, earnings, season shift. */
export function drawSummary(ctx, summary) {
  const p = uiRects().summaryPanel;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  panel(ctx, p.x, p.y, p.w, p.h);
  ctx.fillStyle = '#3b2a1a';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`🌙 Hari ${summary.day} selesai`, p.x + 28, p.y + 40);
  ctx.font = '16px sans-serif';
  const lines = [
    `🌱 ${summary.grew} tanaman tumbuh, ${summary.ripened} matang siap panen`,
    `🌿 ${summary.weeds} gulma baru muncul — klik untuk mencabut`,
    `💧 ${summary.dried} bedeng mengering — siram besok pagi`,
    `🪙 Koin: ${summary.coins} (total panen terjual ${summary.earnedTotal})`,
  ];
  if (summary.seasonChanged) {
    lines.push(`✨ Musim berubah: ${summary.newSeason.icon} ${summary.newSeason.name} — ${summary.newSeason.tip}`);
  } else {
    lines.push(`📅 ${summary.daysLeft} hari lagi di musim ${summary.seasonName}`);
  }
  lines.forEach((line, i) => {
    ctx.fillStyle = '#3b2a1a';
    ctx.fillText(line, p.x + 28, p.y + 92 + i * 34);
  });
  // Season progress bar.
  const barY = p.y + 92 + lines.length * 34 + 10;
  ctx.fillStyle = '#6d543a';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('Kemajuan musim:', p.x + 28, barY);
  ctx.fillStyle = '#e8d5a8';
  ctx.fillRect(p.x + 28, barY + 14, p.w - 56, 14);
  ctx.fillStyle = '#e8a100';
  ctx.fillRect(p.x + 28, barY + 14, (p.w - 56) * (summary.dayInSeason / DAYS_PER_SEASON), 14);
  ctx.fillStyle = '#3b2a1a';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Lanjutkan — klik / tekan Spasi', p.x + p.w / 2, p.y + p.h - 30);
  ctx.textAlign = 'left';
}

/** Title / attract screen with the one-rule pitch and controls. */
export function drawTitle(ctx) {
  ctx.fillStyle = 'rgba(20, 40, 20, 0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 64px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🌱 TUMBUH', CANVAS_W / 2, 180);
  ctx.font = 'bold 26px sans-serif';
  ctx.fillStyle = '#ffd23f';
  ctx.fillText('Kebun Empat Musim', CANVAS_W / 2, 232);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#fff8e7';
  ctx.fillText('Klik bedeng untuk menanam · siram dengan kaleng · panen saat matang · jual untuk koin', CANVAS_W / 2, 300);
  ctx.fillText('Tanam sesuai musim: tanaman kesayangan musimnya memberi hasil ×2!', CANVAS_W / 2, 332);
  ctx.font = '16px sans-serif';
  ctx.fillStyle = '#d8f0c0';
  const controls = [
    '1–7 pilih benih · W siram · H panen · C kompos · E isi air di Sumur',
    'B toko benih · V jual panen · Spasi akhiri hari · P jeda · R mulai ulang · M suara',
  ];
  controls.forEach((line, i) => ctx.fillText(line, CANVAS_W / 2, 392 + i * 28));
  const b = uiRects().titleStart;
  ctx.fillStyle = '#7ed957';
  roundRect(ctx, b.x, b.y, b.w, b.h, 14);
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#1d3a14';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('▶ MULAI BERKEBUN', CANVAS_W / 2, b.y + b.h / 2 + 1);
  ctx.textAlign = 'left';
}

/** Pause overlay. */
export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 40px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('⏸ Jeda — tekan P untuk lanjut', CANVAS_W / 2, CANVAS_H / 2);
  ctx.textAlign = 'left';
}

/** Small toast message at the top of the garden. */
export function drawToast(ctx, text) {
  if (!text) return;
  ctx.font = 'bold 16px sans-serif';
  const w = ctx.measureText(text).width + 32;
  ctx.fillStyle = 'rgba(59,42,26,0.9)';
  roundRect(ctx, CANVAS_W / 2 - w / 2, 108, w, 34, 10);
  ctx.fill();
  ctx.fillStyle = '#ffd23f';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, CANVAS_W / 2, 126);
  ctx.textAlign = 'left';
}

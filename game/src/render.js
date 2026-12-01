// render.js — the garden itself: sky, soil, beds and the plants. Every plant
// is drawn in code (no image assets), recognisable at every growth stage:
// sprout, leafy bush, flowering, then ripe with its fruit showing.

import {
  CANVAS_W, CANVAS_H, GRID_COLS, GRID_ROWS, BED_W, BED_H,
  BED_GAP_X, BED_GAP_Y, GRID_X, GRID_Y, PALETTE, SEASON_STYLE,
} from './config.js';
import { cropById, stageOf } from './crops.js';
import { seasonIndexOfDay } from './seasons.js';

/** Top-left pixel of a bed by index. */
export function bedRect(index) {
  const col = index % GRID_COLS;
  const row = Math.floor(index / GRID_COLS);
  return {
    x: GRID_X + col * (BED_W + BED_GAP_X),
    y: GRID_Y + row * (BED_H + BED_GAP_Y),
    w: BED_W,
    h: BED_H,
  };
}

/** Centre pixel of a bed by index. */
export function bedCenter(index) {
  const r = bedRect(index);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

/** Bed index under a canvas point, or -1. */
export function bedAtPoint(px, py) {
  for (let i = 0; i < GRID_COLS * GRID_ROWS; i++) {
    const r = bedRect(i);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return i;
  }
  return -1;
}

/** Paint the sky + ground for the current season. */
export function drawBackground(ctx, day) {
  const style = SEASON_STYLE[seasonIndexOfDay(day)];
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  sky.addColorStop(0, style.sky);
  sky.addColorStop(0.45, '#eaf7e2');
  sky.addColorStop(1, style.ground);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  // Soft sun and drifting clouds.
  ctx.fillStyle = 'rgba(255, 244, 180, 0.9)';
  ctx.beginPath();
  ctx.arc(1180, 62, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (const [cx, cy, s] of [[220, 78, 1], [520, 52, 0.7], [860, 88, 0.85]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, 46 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Fence line behind the beds.
  ctx.strokeStyle = 'rgba(107,74,44,0.55)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(60, GRID_Y - 18);
  ctx.lineTo(CANVAS_W - 60, GRID_Y - 18);
  ctx.stroke();
  ctx.lineWidth = 3;
  for (let x = 90; x < CANVAS_W - 60; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, GRID_Y - 34);
    ctx.lineTo(x, GRID_Y - 4);
    ctx.stroke();
  }
}

/** Draw one bed: soil (dark when wet), furrows, plant, weed, ripe glow. */
export function drawBed(ctx, bed, index, hovered) {
  const r = bedRect(index);
  const wet = bed.moisture;
  ctx.save();
  // Soil colour blends dry -> wet with moisture.
  const dry = [185, 138, 90];
  const wetC = [122, 82, 48];
  const mix = wetC.map((w, i) => Math.round(dry[i] + (w - dry[i]) * wet));
  ctx.fillStyle = `rgb(${mix[0]},${mix[1]},${mix[2]})`;
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.soilEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
  // Furrows.
  ctx.strokeStyle = 'rgba(60,38,20,0.35)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(r.x + 10, r.y + (r.h / 3) * i);
    ctx.lineTo(r.x + r.w - 10, r.y + (r.h / 3) * i);
    ctx.stroke();
  }
  if (bed.cropId) {
    const crop = cropById(bed.cropId);
    drawPlant(ctx, crop, stageOf(bed.progress), r.x + r.w / 2, r.y + r.h / 2 + 8, bed.progress);
    if (bed.progress >= 1) {
      ctx.strokeStyle = PALETTE.ripeGlow;
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      roundRect(ctx, r.x + 3, r.y + 3, r.w - 6, r.h - 6, 10);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  if (bed.weed) drawWeed(ctx, r.x + 18, r.y + r.h - 18);
  if (bed.fertilized) {
    ctx.fillStyle = '#8b5a2b';
    ctx.beginPath();
    ctx.arc(r.x + r.w - 16, r.y + 16, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('+', r.x + r.w - 16, r.y + 16);
  }
  // Moisture dots under the bed.
  ctx.fillStyle = wet >= 0.5 ? '#3fa7d6' : 'rgba(255,255,255,0.65)';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(r.x + r.w / 2 - 14 + i * 14, r.y + r.h - 7, i < Math.round(wet * 3) ? 4 : 3, 0, Math.PI * 2);
    ctx.fill();
  }
  if (hovered) {
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 3;
    roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 13);
    ctx.stroke();
  }
  ctx.restore();
}

/** Draw a weed tuft. */
function drawWeed(ctx, x, y) {
  ctx.strokeStyle = '#5c6b4a';
  ctx.lineWidth = 2.5;
  for (const dx of [-8, 0, 8]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, y);
    ctx.quadraticCurveTo(x + dx - 3, y - 12, x + dx - 6, y - 16);
    ctx.stroke();
  }
}

/**
 * Draw one plant at a growth stage. Stage 0: sprout. Stage 1: leafy bush.
 * Stage 2: flowering. Stage 3: ripe, fruit in the crop's own colour.
 */
export function drawPlant(ctx, crop, stage, cx, cy, progress) {
  ctx.save();
  ctx.translate(cx, cy);
  const sway = Math.sin(Date.now() / 900 + cx * 0.05) * 1.5;
  ctx.translate(sway, 0);
  if (stage === 0) {
    // Sprout: two small leaves.
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-8, -10, -14, -14);
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(8, -10, 14, -14);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(-13, -14, 7, 4, -0.6, 0, Math.PI * 2);
    ctx.ellipse(13, -14, 7, 4, 0.6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Stem + leaves, bigger each stage.
    const h = stage === 1 ? 22 : stage === 2 ? 30 : 34;
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.quadraticCurveTo(2, -h / 2, 0, -h);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    for (const [lx, ly, rot] of [[-12, -h * 0.45, -0.7], [12, -h * 0.6, 0.7], [-8, -h * 0.8, -0.4]]) {
      ctx.beginPath();
      ctx.ellipse(lx, ly, 11, 5.5, rot, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage === 2) {
      // Flowers: white/pink petals around the stem top.
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 7, -h - 4 + Math.sin(a) * 5, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#f2b705';
      ctx.beginPath();
      ctx.arc(0, -h - 4, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage === 3) {
      // Ripe fruit in the crop's colour, sized per crop.
      const fruits = crop.id === 'labu' ? [[0, -8, 15]] :
        crop.id === 'kubis' ? [[0, -6, 13]] :
        crop.id === 'bunga' ? [[0, -h - 6, 13]] :
        [[-11, -4, 7], [10, -8, 7], [0, -16, 7]];
      for (const [fx, fy, fr] of fruits) {
        ctx.fillStyle = crop.colour;
        ctx.beginPath();
        ctx.arc(fx, fy, fr, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.2)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      if (crop.id === 'bunga') {
        ctx.fillStyle = '#6b4a2c';
        ctx.beginPath();
        ctx.arc(0, -h - 6, 7, 0, Math.PI * 2);
        ctx.fill();
      }
      if (crop.id === 'wortel') {
        ctx.fillStyle = '#e8722a';
        ctx.beginPath();
        ctx.moveTo(-6, 2);
        ctx.lineTo(6, 2);
        ctx.lineTo(0, 16);
        ctx.closePath();
        ctx.fill();
      }
    }
  }
  ctx.restore();
  // Growth progress bar under the plant.
  if (stage < 3) {
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(cx - 24, cy + 20, 48, 5);
    ctx.fillStyle = '#7ed957';
    ctx.fillRect(cx - 24, cy + 20, 48 * progress, 5);
  }
}

/** Draw the pond / well the player clicks to refill the can. */
export function drawWell(ctx, rect, hovered) {
  ctx.save();
  ctx.fillStyle = '#8ecae6';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 14);
  ctx.fill();
  ctx.strokeStyle = '#2a6f97';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#2a6f97';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('💧 SUMUR', rect.x + rect.w / 2, rect.y + 18);
  ctx.font = '12px sans-serif';
  ctx.fillText('klik / E: isi ulang', rect.x + rect.w / 2, rect.y + rect.h - 14);
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(rect.x + rect.w / 2, rect.y + rect.h / 2 + 6, 26, 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  if (hovered) {
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    roundRect(ctx, rect.x - 2, rect.y - 2, rect.w + 4, rect.h + 4, 15);
    ctx.stroke();
  }
  ctx.restore();
}

/** Draw the tool in hand at the cursor: watering can, seed packet or hand. */
export function drawToolCursor(ctx, tool, seedCrop, mouse) {
  if (!mouse) return;
  ctx.save();
  ctx.translate(mouse.x, mouse.y);
  if (tool === 'water') {
    // Watering can: body + spout, tilted.
    ctx.rotate(-0.25);
    ctx.fillStyle = '#3fa7d6';
    roundRect(ctx, -16, -8, 30, 20, 6);
    ctx.fill();
    ctx.strokeStyle = '#2a6f97';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(30, -8);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-20, -4, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('💧', 26, -14);
  } else if (tool === 'seed' && seedCrop) {
    ctx.fillStyle = '#fff8e7';
    roundRect(ctx, -14, -18, 28, 36, 4);
    ctx.fill();
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(seedCrop.emoji, 0, 0);
  } else if (tool === 'compost') {
    ctx.fillStyle = '#8b5a2b';
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('+', 0, 1);
  } else {
    // Open hand.
    ctx.font = '26px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✋', 0, 0);
  }
  ctx.restore();
}

/** Rounded-rectangle path helper. */
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

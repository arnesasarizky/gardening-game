// particles.js — floating feedback for TUMBUH: water droplets, coin pops,
// sparkles and drifting leaves. Particles are pure canvas drawing, spawned by
// game actions and by the seasons, and they die on their own.

/** Make a fresh particle list. */
export function newParticles() {
  return [];
}

/** Spawn water droplets above a bed (x, y in canvas pixels). */
export function spawnDroplets(list, x, y) {
  for (let i = 0; i < 10; i++) {
    list.push({
      kind: 'drop',
      x: x - 18 + Math.random() * 36,
      y: y - 30 - Math.random() * 14,
      vx: (Math.random() - 0.5) * 20,
      vy: 90 + Math.random() * 60,
      life: 0.55,
      max: 0.55,
      size: 3 + Math.random() * 3,
    });
  }
}

/** Spawn a burst of golden coins above a harvested bed. */
export function spawnCoins(list, x, y, count = 6) {
  for (let i = 0; i < count; i++) {
    list.push({
      kind: 'coin',
      x: x + (Math.random() - 0.5) * 40,
      y: y - 10 - Math.random() * 20,
      vx: (Math.random() - 0.5) * 50,
      vy: -90 - Math.random() * 70,
      life: 0.9,
      max: 0.9,
      size: 5 + Math.random() * 3,
    });
  }
}

/** Spawn sparkles for a season change or a ripe crop. */
export function spawnSparkles(list, x, y, count = 12) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 30 + Math.random() * 60;
    list.push({
      kind: 'spark',
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      life: 0.8,
      max: 0.8,
      size: 2 + Math.random() * 3,
    });
  }
}

/** Spawn a floating "+N" earnings label above a bed. */
export function spawnFloatText(list, x, y, text, colour = '#b8860b') {
  list.push({
    kind: 'text',
    x,
    y,
    vx: 0,
    vy: -46,
    life: 1.2,
    max: 1.2,
    size: 20,
    text,
    colour,
  });
}

/** Advance all particles by dt seconds and drop the dead ones. */
export function updateParticles(list, dt) {
  for (let i = list.length - 1; i >= 0; i--) {
    const p = list[i];
    p.life -= dt;
    if (p.life <= 0) {
      list.splice(i, 1);
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.kind === 'coin') p.vy += 260 * dt;
    if (p.kind === 'drop') p.vy += 120 * dt;
  }
}

/** Draw every particle on the canvas context. */
export function drawParticles(ctx, list) {
  for (const p of list) {
    const a = Math.max(0, p.life / p.max);
    if (p.kind === 'drop') {
      ctx.globalAlpha = a;
      ctx.fillStyle = '#3fa7d6';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.size * 0.6, p.size, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'coin') {
      ctx.globalAlpha = a;
      ctx.fillStyle = '#f2b705';
      ctx.strokeStyle = '#b8860b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#b8860b';
      ctx.font = `bold ${Math.round(p.size)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('¢', p.x, p.y + 0.5);
    } else if (p.kind === 'spark') {
      ctx.globalAlpha = a;
      ctx.fillStyle = '#ffd23f';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * a, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'text') {
      ctx.globalAlpha = Math.min(1, a * 1.4);
      ctx.fillStyle = p.colour;
      ctx.font = `bold ${p.size}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 4;
      ctx.strokeText(p.text, p.x, p.y);
      ctx.fillText(p.text, p.x, p.y);
    }
  }
  ctx.globalAlpha = 1;
}

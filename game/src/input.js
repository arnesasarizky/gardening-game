// input.js — mouse + keyboard input for TUMBUH. The canvas reports clicks in
// its own coordinate space (scaled from the displayed size), and keys map to
// tools and actions. Same-frame response: a click applies its tool at once,
// no drag or hold needed.

import { KEYS } from './config.js';

/** Convert a pointer event on the canvas to game coordinates. */
export function eventPos(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

/**
 * Attach input handlers. `handlers` is an object of callbacks:
 * click(pos), key(action), move(pos). Returns a detach function.
 */
export function attachInput(canvas, handlers) {
  const onClick = (event) => {
    event.preventDefault();
    handlers.click(eventPos(canvas, event));
  };
  const onMove = (event) => {
    handlers.move(eventPos(canvas, event));
  };
  const onKey = (event) => {
    const k = event.key.toLowerCase();
    if (k === KEYS.pause) handlers.key('pause');
    else if (k === KEYS.restart) handlers.key('restart');
    else if (k === KEYS.endDay) handlers.key('endDay');
    else if (k === KEYS.shop) handlers.key('shop');
    else if (k === KEYS.sellAll) handlers.key('sellAll');
    else if (k === KEYS.waterTool) handlers.key('tool-water');
    else if (k === KEYS.handTool) handlers.key('tool-hand');
    else if (k === KEYS.compostTool) handlers.key('tool-compost');
    else if (k === KEYS.refill) handlers.key('refill');
    else if (k === 'm') handlers.key('mute');
    else if (k >= '1' && k <= '7') handlers.key(`seed-${Number(k) - 1}`);
    else if (k === 'escape') handlers.key('escape');
    else if (k === 'enter') handlers.key('confirm');
    else return;
    event.preventDefault();
  };
  canvas.addEventListener('click', onClick);
  canvas.addEventListener('mousemove', onMove);
  window.addEventListener('keydown', onKey);
  return () => {
    canvas.removeEventListener('click', onClick);
    canvas.removeEventListener('mousemove', onMove);
    window.removeEventListener('keydown', onKey);
  };
}

/** True when a point lies inside a rectangle {x, y, w, h}. */
export function hitRect(px, py, rect) {
  return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}

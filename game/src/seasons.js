// seasons.js — the four-season calendar of TUMBUH. A season lasts seven days;
// the calendar strip across the top of the screen shows all four seasons with
// the current day highlighted, so the plant-now vs season-reward choice is
// always visible before the player commits a seed.

import { DAYS_PER_SEASON, SEASON_COUNT, SEASON_STYLE } from './config.js';

export const SEASONS = [
  { id: 'semi', name: 'Semi', icon: '🌸', tip: 'Wortel & Stroberi ×2' },
  { id: 'panas', name: 'Panas', icon: '☀️', tip: 'Tomat & Cabai ×2' },
  { id: 'gugur', name: 'Gugur', icon: '🍂', tip: 'Kubis & Labu ×2' },
  { id: 'dingin', name: 'Dingin', icon: '❄️', tip: 'Bunga Matahari ×2' },
];

/** Season index (0-3) for a 1-based day number. */
export function seasonIndexOfDay(day) {
  return Math.floor((day - 1) / DAYS_PER_SEASON) % SEASON_COUNT;
}

/** Season object for a 1-based day number. */
export function seasonOfDay(day) {
  return SEASONS[seasonIndexOfDay(day)];
}

/** Day within the current season (1-7). */
export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

/** Days left in the current season, counting today. */
export function daysLeftInSeason(day) {
  return DAYS_PER_SEASON - dayInSeason(day) + 1;
}

/** True when tomorrow starts a new season. */
export function seasonChangesTomorrow(day) {
  return dayInSeason(day) === DAYS_PER_SEASON;
}

/** Visual style (sky, ground, accent) for a season index. */
export function seasonStyle(index) {
  return SEASON_STYLE[index % SEASON_COUNT];
}

/** Short calendar label, e.g. "Hari 9 · Panas (hari ke-2)". */
export function calendarLabel(day) {
  const s = seasonOfDay(day);
  return `Hari ${day} · ${s.name} (hari ke-${dayInSeason(day)} dari ${DAYS_PER_SEASON})`;
}

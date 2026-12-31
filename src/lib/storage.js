import { TOPPINGS } from './toppings.js';
import { SPONGES } from './flavours.js';
import { SAMPLE, THIS_YEAR } from './sample.js';

const store = {
  get(k) {
    try {
      return JSON.parse(localStorage.getItem(k));
    } catch {
      return null;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch {}
  },
};
const hex = (v, d) => (/^#[0-9a-f]{6}$/i.test(v) ? v : d);
const topOK = (k) =>
  typeof k === 'string' &&
  (Object.hasOwn(TOPPINGS, k) || (k.startsWith('e:') && k.length > 2 && k.length < 20));
export const goodYear = (year) => {
  const y = Math.trunc(+year);
  return y >= 2000 && y <= 2098 ? y : THIS_YEAR;
};

// One for each month
export const MOST_MOMENTS = 12;

// Checks a cake that came from storage or a link, and fixes what it can
export const clean = (c) => {
  if (!c || !Array.isArray(c.wins) || c.wins.length < 2) return null;
  const l = c.look || {},
    d = SAMPLE.look;
  return {
    name: String(c.name || 'My cake').slice(0, 28),
    line: String(c.line || '')
      .trim()
      .slice(0, 50),
    year: goodYear(c.year),
    look: {
      f: hex(l.f, d.f),
      s: hex(l.s, d.s),
      b: hex(l.b, d.b),
      g: Object.hasOwn(SPONGES, l.g) ? l.g : d.g,
    },
    wins: c.wins.slice(0, MOST_MOMENTS).map((w) => ({
      k: topOK(w?.k) ? w.k : 'star',
      t: String(w?.t || '').slice(0, 60),
      s: String(w?.s || '').slice(0, 140),
    })),
  };
};

// These names must stay as they are, or people lose the cakes they saved
export const loadMine = () => clean(store.get('kek-mine'));
export const saveMine = (cake) => store.set('kek-mine', cake);
export const loadWish = (year) => store.get('kek-wish-' + year);
export const saveWish = (year, wish) => store.set('kek-wish-' + year, wish);

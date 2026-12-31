import { TOPPINGS } from './toppings.js';
import { SPONGES } from './flavours.js';
import { SAMPLE, THIS_YEAR } from './sample.js';

// When the browser refuses to save, cakes last until the page closes
const unsaved = new Map();

const store = {
  get(key) {
    if (unsaved.has(key)) return JSON.parse(unsaved.get(key));
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch {
      return null;
    }
  },
  set(key, value) {
    const text = JSON.stringify(value);
    try {
      localStorage.setItem(key, text);
      unsaved.delete(key);
    } catch {
      unsaved.set(key, text);
    }
  },
};

const colourOr = (value, usual) =>
  typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value : usual;
const isTopping = (value) =>
  typeof value === 'string' &&
  (Object.hasOwn(TOPPINGS, value) || (value.startsWith('e:') && value.length > 2 && value.length < 20));
const textUpTo = (length, value) => String(value || '').slice(0, length);

export const goodYear = (year) => {
  const y = Math.trunc(+year);
  return y >= 2000 && y <= 2098 ? y : THIS_YEAR;
};

// One for each month
export const MOST_MOMENTS = 12;

// Checks a cake that came from storage or a link, and fixes what it can
export function clean(cake) {
  if (!cake || !Array.isArray(cake.moments) || cake.moments.length < 2) return null;
  const look = cake.look || {};
  const usual = SAMPLE.look;
  const to = textUpTo(20, String(cake.to || '').trim());
  const from = textUpTo(20, String(cake.from || '').trim());
  return {
    name: textUpTo(28, cake.name || 'My cake'),
    line: textUpTo(50, String(cake.line || '').trim()),
    ...(to && { to, from }), // only on a cake made for someone else
    year: goodYear(cake.year),
    look: {
      frosting: colourOr(look.frosting, usual.frosting),
      side: colourOr(look.side, usual.side),
      background: colourOr(look.background, usual.background),
      sponge: Object.hasOwn(SPONGES, look.sponge) ? look.sponge : usual.sponge,
    },
    moments: cake.moments.slice(0, MOST_MOMENTS).map((moment) => ({
      topping: isTopping(moment?.topping) ? moment.topping : 'star',
      title: textUpTo(60, moment?.title),
      story: textUpTo(140, moment?.story),
    })),
  };
}

// Saved cakes use the short names from the first version of the page, so that older cakes still open
const toSaved = ({ look, moments, ...rest }) => ({
  ...rest,
  look: { f: look.frosting, s: look.side, b: look.background, g: look.sponge },
  wins: moments.map(({ topping, title, story }) => ({ k: topping, t: title, s: story })),
});
const fromSaved = (saved) =>
  saved &&
  clean({
    ...saved,
    look: { frosting: saved.look?.f, side: saved.look?.s, background: saved.look?.b, sponge: saved.look?.g },
    moments: saved.wins?.map?.((win) => ({ topping: win?.k, title: win?.t, story: win?.s })),
  });

// These names must stay as they are, or people lose the cakes they saved
export const loadMine = () => fromSaved(store.get('kek-mine'));
export const saveMine = (cake) => store.set('kek-mine', toSaved(cake));
export const loadGift = () => fromSaved(store.get('kek-gift')); // the last cake made for someone else
export const saveGift = (cake) => store.set('kek-gift', toSaved(cake));
export const loadWish = (year) => store.get('kek-wish-' + year);
export const saveWish = (year, wish) => store.set('kek-wish-' + year, wish);
export const loadCounted = () => store.get('kek-counted');
export const saveCounted = (counted) => store.set('kek-counted', counted);

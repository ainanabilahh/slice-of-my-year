import { rgb, tone } from './colors.js';

// name, frosting, side, background, sponge, note, filling
export const FLAVOURS = [
  ['Bandung', '#f4709b', '#fff1f3', '#ffd23f', 'vanila', 'rose milk', '#ff5a7f'],
  ['Pandan', '#5fae57', '#f7fbe4', '#ffcf9e', 'pandan', 'sweet leaf', '#3f9a4a'],
  ['Gula melaka', '#a8622c', '#f8e3c2', '#8ed3c7', 'coklat', 'palm sugar', '#e0a050'],
  ['Teh tarik', '#d08a4e', '#fff0da', '#f26b4e', 'vanila', 'milk tea', '#c9743a'],
  ['Bunga telang', '#4a63d8', '#eef1ff', '#ffe27a', 'ube', 'butterfly pea', '#3f58d0'],
  ['Durian', '#e8c93a', '#fffbe0', '#7cc4f5', 'vanila', 'king of fruits', '#f2c200'],
];
// name, colour
export const SPONGES = {
  vanila: ['Vanilla', '#f6cf8b'],
  coklat: ['Chocolate', '#8a5334'],
  velvet: ['Red velvet', '#b3263a'],
  pandan: ['Pandan', '#b5cc78'],
  ube: ['Ube', '#b79be8'],
};
export const flavour = (f) => ({ f: f[1], s: f[2], b: f[3], g: f[4] });
const CREAM = '#fff6ec';
const JAM = '#ff5a7f';
const apart = (a, b) => Math.hypot(...rgb(a).map((c, i) => c - rgb(b)[i]));

// One filling for the whole cake. It follows the flavour, or the frosting when someone mixed their own colours.
export function filling({ f, g }) {
  const known = FLAVOURS.find((flavour) => flavour[1] === f.toLowerCase());
  if (known) return known[6];
  if (apart(f, CREAM) < 60) return JAM; // it would vanish between the layers of cream
  return apart(f, SPONGES[g][1]) < 60 ? tone(f, -0.3) : f;
}

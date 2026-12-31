import { rgb, tone } from './colours.js';

export const FLAVOURS = [
  {
    name: 'Bandung',
    note: 'rose milk',
    frosting: '#f4709b',
    side: '#fff1f3',
    background: '#ffd23f',
    sponge: 'vanila',
    filling: '#ff5a7f',
  },
  {
    name: 'Pandan',
    note: 'sweet leaf',
    frosting: '#5fae57',
    side: '#f7fbe4',
    background: '#ffcf9e',
    sponge: 'pandan',
    filling: '#3f9a4a',
  },
  {
    name: 'Gula melaka',
    note: 'palm sugar',
    frosting: '#a8622c',
    side: '#f8e3c2',
    background: '#8ed3c7',
    sponge: 'coklat',
    filling: '#e0a050',
  },
  {
    name: 'Teh tarik',
    note: 'milk tea',
    frosting: '#d08a4e',
    side: '#fff0da',
    background: '#f26b4e',
    sponge: 'vanila',
    filling: '#c9743a',
  },
  {
    name: 'Bunga telang',
    note: 'butterfly pea',
    frosting: '#4a63d8',
    side: '#eef1ff',
    background: '#ffe27a',
    sponge: 'ube',
    filling: '#3f58d0',
  },
  {
    name: 'Durian',
    note: 'king of fruits',
    frosting: '#e8c93a',
    side: '#fffbe0',
    background: '#7cc4f5',
    sponge: 'vanila',
    filling: '#f2c200',
  },
];
export const SPONGES = {
  vanila: { name: 'Vanilla', colour: '#f6cf8b' },
  coklat: { name: 'Chocolate', colour: '#8a5334' },
  velvet: { name: 'Red velvet', colour: '#b3263a' },
  pandan: { name: 'Pandan', colour: '#b5cc78' },
  ube: { name: 'Ube', colour: '#b79be8' },
};

// What a flavour puts on a cake
export const lookOf = ({ frosting, side, background, sponge }) => ({ frosting, side, background, sponge });

const CREAM = '#fff6ec';
const JAM = '#ff5a7f';
const apart = (a, b) => Math.hypot(...rgb(a).map((c, i) => c - rgb(b)[i]));

// One filling for the whole cake. It follows the flavour, or the frosting when someone mixed their own colours.
export function filling({ frosting, sponge }) {
  const known = FLAVOURS.find((flavour) => flavour.frosting === frosting.toLowerCase());
  if (known) return known.filling;
  if (apart(frosting, CREAM) < 60) return JAM; // it would vanish between the layers of cream
  return apart(frosting, SPONGES[sponge].colour) < 60 ? tone(frosting, -0.3) : frosting;
}

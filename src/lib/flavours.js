// name, frosting, side, background, sponge, note
export const FLAVOURS = [
  ['Bandung', '#f4709b', '#fff1f3', '#ffd23f', 'vanila', 'rose milk'],
  ['Pandan', '#5fae57', '#f7fbe4', '#ffcf9e', 'pandan', 'sweet leaf'],
  ['Gula melaka', '#a8622c', '#f8e3c2', '#8ed3c7', 'coklat', 'palm sugar'],
  ['Teh tarik', '#d08a4e', '#fff0da', '#f26b4e', 'vanila', 'milk tea'],
  ['Bunga telang', '#4a63d8', '#eef1ff', '#ffe27a', 'ube', 'butterfly pea'],
  ['Durian', '#e8c93a', '#fffbe0', '#7cc4f5', 'vanila', 'king of fruits'],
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
// Layer colours between the sponges
export const FILLINGS = [
  '#ff5a7f',
  '#ffb000',
  '#6fbf73',
  '#7a5bd6',
  '#ff8246',
  '#2f9fd8',
  '#b0386e',
  '#e5cf3b',
  '#8d4b32',
];

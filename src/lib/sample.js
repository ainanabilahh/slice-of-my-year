import { FLAVOURS, flavour } from './flavours.js';

export const THIS_YEAR = new Date().getFullYear();

export const SAMPLE = {
  year: THIS_YEAR,
  look: flavour(FLAVOURS[0]),
  name: 'Slice of my ' + THIS_YEAR,
  wins: [
    { k: 'cup', t: 'Finished the big project', s: 'Nearly gave up three times. Shipped it anyway.' },
    { k: 'plane', t: 'First solo trip', s: 'Got lost once, came home with a story.' },
    { k: 'plant', t: 'Kept a plant alive', s: 'All twelve months. It even grew a new leaf.' },
    { k: 'book', t: 'Read 6 books', s: 'Two of them for the pretty covers.' },
  ],
};

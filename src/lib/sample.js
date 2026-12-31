import { FLAVOURS, flavour } from './flavours.js';

// In January most people are still looking back at the year that just ended
const today = new Date();
export const THIS_YEAR = today.getFullYear() - (today.getMonth() === 0 ? 1 : 0);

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

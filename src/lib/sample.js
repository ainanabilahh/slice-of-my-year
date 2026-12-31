import { FLAVOURS, lookOf } from './flavours.js';

// In January most people are still looking back at the year that just ended
const today = new Date();
export const THIS_YEAR = today.getFullYear() - (today.getMonth() === 0 ? 1 : 0);

export const SAMPLE = {
  year: THIS_YEAR,
  look: lookOf(FLAVOURS[0]),
  name: 'Slice of my ' + THIS_YEAR,
  moments: [
    {
      topping: 'cup',
      title: 'Finished the big project',
      story: 'Nearly gave up three times. Shipped it anyway.',
    },
    { topping: 'plane', title: 'First solo trip', story: 'Got lost once, came home with a story.' },
    { topping: 'plant', title: 'Kept a plant alive', story: 'All twelve months. It even grew a new leaf.' },
    { topping: 'book', title: 'Read 6 books', story: 'Two of them for the pretty covers.' },
  ],
};

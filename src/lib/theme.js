import { inkOn, lum, rgb } from './colors.js';

const byCandlelight = (hex, amount) =>
  '#' +
  rgb(hex)
    .map((c, i) =>
      Math.round(c * amount * 0.7 + [46, 11, 40][i] * (1 - amount))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');

// CSS values for the page around the cake
export function roomColours(look, lit) {
  const bg = lit ? byCandlelight(look.b, 0.1) : look.b;
  return {
    '--bg': bg,
    '--ink': lit ? '#fff3e2' : inkOn(bg),
    'color-scheme': lum(bg) > 0.18 ? 'light' : 'dark',
  };
}

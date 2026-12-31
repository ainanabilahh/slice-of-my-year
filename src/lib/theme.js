import { inkOn, lum, rgb, tone } from './colors.js';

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
    '--table': lit ? byCandlelight(look.b, 0.2) : tone(bg, -0.06),
    '--ink': lit ? '#fff3e2' : inkOn(tone(bg, -0.03)),
    'color-scheme': lum(bg) > 0.18 ? 'light' : 'dark',
  };
}

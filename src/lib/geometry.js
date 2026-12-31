import { tone } from './colours.js';
import { SPONGES, filling } from './flavours.js';

// The cake is a squashed cylinder. Angles are in degrees and 90 faces the viewer.
export const CENTRE = { x: 200, y: 248 };
export const RADIUS = 136;
export const HEIGHT = 92;
export const SQUASH = 0.5;

export const sin = (deg) => Math.sin((deg * Math.PI) / 180);
export const cos = (deg) => Math.cos((deg * Math.PI) / 180);

// One slice per moment, plus one for next year
export const sliceAngle = (cake) => 360 / (cake.moments.length + 1);

// How far to turn the cake so that slice i faces the viewer
export const turnTo = (cake, i) => 90 - (i + 0.5) * sliceAngle(cake);

// A point on the cake: angle, distance from the middle, height above the plate
export const point = (at, angle, r, h) => ({
  x: +(at.x + cos(angle) * r).toFixed(1),
  y: +(at.y + sin(angle) * r * SQUASH - h).toFixed(1),
});

// Darken a colour, and warm it up while the room is dark
export function shade(hex, amount, light) {
  const warm = light < 0.95 ? [1, 0.86, 0.84] : [1, 1, 1];
  const channels = [1, 3, 5].map((p, j) =>
    Math.round(Math.min(255, parseInt(hex.slice(p, p + 2), 16) * amount * warm[j])),
  );
  return `rgb(${channels.join()})`;
}

const dripLength = (angle) => 13 + 9 * sin(angle * 9) + 5 * Math.sin((angle * 14 * Math.PI) / 180 + 1);

// Everything needed to draw slice i, back to front: flat shapes first, then cream dots
export function sliceShapes(cake, i, startAngle, at, light) {
  const { look } = cake;
  const sponge = SPONGES[look.sponge].colour;
  const icing = tone(look.frosting, -0.1);
  const width = sliceAngle(cake);
  const endAngle = startAngle + width;
  const steps = Math.ceil(width / 6);
  const step = width / steps;
  const shapes = [];
  const drips = [];
  const dots = [];

  const shape = (points, fill) => ({ d: `M${points.map((p) => `${p.x} ${p.y}`).join('L')}Z`, fill });

  // The two cut sides, with the layers showing
  const cutSide = (angle, amount) => {
    const layers = [
      [0, 0.36, sponge],
      [0.36, 0.42, '#fff6ec'],
      [0.42, 0.54, filling(look)],
      [0.54, 0.6, '#fff6ec'],
      [0.6, 0.93, sponge],
      [0.93, 1, icing],
    ];
    for (const [from, to, colour] of layers) {
      const corners = [
        point(at, angle, 0, from * HEIGHT),
        point(at, angle, RADIUS, from * HEIGHT),
        point(at, angle, RADIUS, to * HEIGHT),
        point(at, angle, 0, to * HEIGHT),
      ];
      shapes.push(shape(corners, shade(colour, amount * light, light)));
    }
  };
  if (-cos(startAngle) > 0.01) cutSide(startAngle, 0.97);
  if (cos(endAngle) > 0.01) cutSide(endAngle, 0.82);

  // The round outside, in narrow strips so that it can be shaded
  for (let j = 0; j < steps; j++) {
    const a = startAngle + j * step;
    const b = a + step;
    const middle = a + step / 2;
    if (sin(middle) < -0.05) continue;
    const strip = [
      point(at, a, RADIUS, 0),
      point(at, b, RADIUS, 0),
      point(at, b, RADIUS, HEIGHT),
      point(at, a, RADIUS, HEIGHT),
    ];
    shapes.push(shape(strip, shade(look.side, light * (0.86 - 0.15 * cos(middle)), light)));
  }

  // The top
  const rim = Array.from({ length: steps + 1 }, (_, j) => point(at, startAngle + j * step, RADIUS, HEIGHT));
  shapes.push(shape([point(at, 0, 0, HEIGHT), ...rim], shade(look.frosting, light, light)));

  // Icing running down the outside
  for (let j = 0; j < steps * 2; j++) {
    const a = startAngle + (j * step) / 2;
    const b = a + step / 2;
    const middle = (a + b) / 2;
    if (sin(middle) < -0.05) continue;
    const along = i * width + (j * step) / 2;
    const run = [
      point(at, a, RADIUS, HEIGHT + 0.5),
      point(at, b, RADIUS, HEIGHT + 0.5),
      point(at, b, RADIUS, HEIGHT - dripLength(along + step / 2)),
      point(at, a, RADIUS, HEIGHT - dripLength(along)),
    ];
    drips.push(shape(run, shade(icing, light * (0.95 - 0.12 * cos(middle)), light)));
  }

  // Cream dots around the bottom and the top
  const count = Math.max(3, Math.round(width / 9));
  const angles = Array.from({ length: count }, (_, j) => startAngle + ((j + 0.5) * width) / count);
  for (const angle of angles) {
    if (sin(angle) < -0.02) continue;
    const { x, y } = point(at, angle, RADIUS, 3);
    dots.push({ x, y, r: 6.5, fill: shade(tone(look.frosting, 0.6), light, light) });
    dots.push({ x: x - 1.6, y: y - 1.8, r: 2, fill: shade('#ffffff', light, light) });
  }
  for (const angle of angles) {
    dots.push({
      ...point(at, angle, RADIUS * 0.93, HEIGHT + 2),
      r: 5.5,
      fill: shade(look.side, light, light),
    });
  }

  return { shapes: [...shapes, ...drips], dots };
}

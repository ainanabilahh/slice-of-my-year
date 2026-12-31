import { cubicInOut } from 'svelte/easing';
import { turnTo } from './geometry.js';

// What the video shows at every moment, as settings for the Cake component.
// The page's own cutting is made for tapping, so the video has its own, quicker timing.

const BURN = 1.4;
const BLOW = 1;
const LIGHTS_ON = 0.7;
const PULL = 0.6;
const CLEAR = 0.25;
const TURN = 0.35;
const ENDING = 2.6;

const LONGEST = 58; // Instagram cuts a Story at 60 seconds

// How long each slice stays on its plate, long enough to read its words
function holds(cake) {
  const { moments } = cake;
  const reading = moments.map(({ title, story }) =>
    Math.max(1.6, 0.8 + 0.045 * (title.length + story.length)),
  );
  const room = LONGEST - BURN - BLOW - LIGHTS_ON - ENDING - moments.length * (PULL + CLEAR + TURN);
  const total = reading.reduce((sum, time) => sum + time, 0);
  return total > room ? reading.map((time) => (time * room) / total) : reading;
}

const mix = (from, to, progress) => from + (to - from) * cubicInOut(progress);

export function storyboard(cake) {
  const count = cake.moments.length;
  const hold = holds(cake);
  const eaten = (i) => new Set(Array.from({ length: i }, (_, j) => j));
  const start = turnTo(cake, 0) + 20;
  const lightsOn = BURN + BLOW;

  // Each part: how long it lasts, and what it shows. progress runs from 0 to 1.
  const parts = [
    { lasts: BURN, show: () => ({ lit: true, light: 0.8, turn: start, room: 0 }) },
    {
      lasts: BLOW,
      show: (progress, time) => {
        const out = Array.from({ length: count }, (_, j) => BURN + (BLOW * (j + 1)) / (count + 1)).filter(
          (wentOut) => wentOut <= time,
        );
        const light = 0.8 - (0.35 * out.length) / count;
        return { lit: true, blowing: progress < 0.9, out, light, turn: start, room: 0 };
      },
    },
    {
      lasts: LIGHTS_ON,
      show: (progress) => ({
        light: mix(0.45, 1, progress),
        turn: mix(start, turnTo(cake, 0), progress),
        confetti: lightsOn,
        room: cubicInOut(progress),
      }),
    },
  ];

  for (let i = 0; i < count; i++) {
    const served = { turn: turnTo(cake, i), gone: eaten(i), pulled: i, confetti: lightsOn };
    parts.push(
      { lasts: PULL, show: (progress) => ({ ...served, pullOut: cubicInOut(progress) }) },
      { lasts: hold[i], moment: i, show: () => ({ ...served, pullOut: 1 }) },
      { lasts: CLEAR, show: (progress) => ({ ...served, pullOut: 1, slideOff: 420 * cubicInOut(progress) }) },
      {
        lasts: TURN,
        show: (progress) => ({
          turn: mix(turnTo(cake, i), turnTo(cake, i + 1), progress),
          gone: eaten(i + 1),
          confetti: lightsOn,
        }),
      },
    );
  }

  const ending = parts.reduce((sum, part) => sum + part.lasts, 0);
  // Only next year's slice is left, and the camera comes closer
  parts.push({
    lasts: ENDING,
    show: (progress) => ({
      turn: turnTo(cake, count),
      gone: eaten(count),
      confetti: ending,
      close: cubicInOut(Math.min(1, progress * 3)),
    }),
  });

  return {
    length: ending + ENDING,
    at(time) {
      let begins = 0;
      let part = parts[0];
      for (part of parts) {
        if (time < begins + part.lasts) break;
        begins += part.lasts;
      }
      const progress = Math.min(1, (time - begins) / part.lasts);
      const { room = 1, close = 0, ...scene } = part.show(progress, time);
      // Text comes in softly at the start of a part
      const fade = Math.min(1, (time - begins) / 0.2);
      return {
        scene: { ...scene, now: time },
        room,
        close,
        moment: part.moment,
        isEnd: part === parts.at(-1),
        fade,
      };
    },
  };
}

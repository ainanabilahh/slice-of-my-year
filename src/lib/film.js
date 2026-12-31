import { flushSync, mount, unmount } from 'svelte';
import FilmedCake from '../components/FilmedCake.svelte';
import { inkOn, rgb } from './colours.js';
import { storyboard } from './storyboard.js';
import { charactersOf } from './text.js';
import { roomColours } from './theme.js';
import { CREDIT, lineUnder } from './words.js';

// Makes an MP4 of the cake being cut, one picture at a time, in the browser. Nothing is uploaded.

// The shape of an Instagram Story
const WIDTH = 1080;
const HEIGHT = 1920;
const FPS = 30;

const blend = (from, to, amount) => {
  const end = rgb(to);
  return `rgb(${rgb(from).map((c, i) => Math.round(c + (end[i] - c) * amount))})`;
};

async function toImage(svg) {
  const image = new Image();
  image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await image.decode();
  return image;
}

const TEXT_WIDTH = 900;
const TITLE = { font: 'Grandstander, "Trebuchet MS", sans-serif', weight: 800, size: 76, lines: 2 };
const COVER = { ...TITLE, size: 104 };
const COVER_LINE = { font: 'Figtree, system-ui, sans-serif', weight: 600, size: 54, lines: 2 };
const STORY = { font: 'Figtree, system-ui, sans-serif', weight: 600, size: 46, lines: 4 };

// Break words into lines. A word that is too long on its own, or a language without spaces, breaks anywhere.
function wrap(g, words) {
  const fits = (text) => g.measureText(text).width <= TEXT_WIDTH;
  const lines = [''];
  for (const word of words.trim().split(/\s+/)) {
    const longer = `${lines.at(-1)} ${word}`.trim();
    if (fits(longer)) lines[lines.length - 1] = longer;
    else if (fits(word)) lines.push(word);
    else {
      if (lines.at(-1)) lines.push('');
      for (const letter of charactersOf(word)) {
        if (!fits(lines.at(-1) + letter)) lines.push('');
        lines[lines.length - 1] += letter;
      }
    }
  }
  return lines;
}

// Centred text, made smaller until it fits its lines. Gives back where the next text can start.
function write(g, words, top, style) {
  let { size } = style;
  let lines;
  do {
    g.font = `${style.weight} ${size}px ${style.font}`;
    lines = wrap(g, words);
  } while (lines.length > style.lines && (size -= 2) > 24);
  g.textAlign = 'center';
  lines.forEach((line, i) => g.fillText(line, WIDTH / 2, top + size * (0.9 + i * 1.2)));
  return top + size * 1.2 * lines.length;
}

function caption(g, { title, story, colour, opacity, isCover }) {
  g.fillStyle = colour;
  g.globalAlpha = opacity;
  const below = write(g, title, isCover ? 1270 : 1250, isCover ? COVER : TITLE);
  if (story?.trim()) write(g, story, below + 14, isCover ? COVER_LINE : STORY);
  g.globalAlpha = 1;
}

// Low enough to stay clear of the longest story
function signature(g, colour) {
  g.fillStyle = colour;
  g.globalAlpha = 0.75;
  g.font = '600 36px Figtree, system-ui, sans-serif';
  g.textAlign = 'center';
  g.fillText(CREDIT, WIDTH / 2, 1770);
  g.globalAlpha = 1;
}

// Where the camera looks: left, top, width and height
const CAKE_ONLY = [0, -95, 400, 711.1];
const COVER_VIEW = [-10, -111, 420, 746.7]; // close up, for the opening and the ending
const SERVING_VIEW = [-30, -70, 460, 817.8]; // further back, with room for the plate and the words

function view({ withMoments, isCover, room }) {
  if (!withMoments) return CAKE_ONLY.join(' ');
  if (isCover) return COVER_VIEW.join(' ');
  return COVER_VIEW.map((from, i) => from + (SERVING_VIEW[i] - from) * room).join(' ');
}

const loadTools = () => import('./mp4.js');

// iPhones need iOS 16.4 or newer
export async function canFilm() {
  if (!('VideoEncoder' in window)) return false;
  const { canEncodeVideo } = await loadTools();
  return canEncodeVideo('avc', { width: WIDTH, height: HEIGHT });
}

export async function film(cake, { withMoments, onProgress, signal }) {
  const { BufferTarget, CanvasSource, Mp4OutputFormat, Output, Quality } = await loadTools();
  const story = storyboard(cake, { withMoments });
  const night = roomColours(cake.look, true);
  const day = cake.look.background;

  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const g = canvas.getContext('2d', { alpha: false });
  await Promise.all([
    document.fonts.load('800 104px Grandstander'),
    document.fonts.load('600 46px Figtree'),
  ]).catch(() => {});

  const target = document.createElement('div');
  const camera = mount(FilmedCake, {
    target,
    props: {
      cake,
      width: WIDTH,
      height: HEIGHT,
    },
  });

  const output = new Output({
    format: new Mp4OutputFormat({ fastStart: 'in-memory' }),
    target: new BufferTarget(),
  });
  const video = new CanvasSource(canvas, { codec: 'avc', quality: new Quality('high') });
  output.addVideoTrack(video, { frameRate: FPS });

  const frames = Math.round(story.length * FPS);
  let lastDrawing, image;
  try {
    await output.start();
    for (let i = 0; i < frames; i++) {
      signal?.throwIfAborted();
      const { scene, room, moment, isEnd, fade } = story.at(i / FPS);

      const isCover = scene.lit || isEnd;
      camera.show({ ...scene, viewBox: view({ withMoments, isCover, room }) });
      flushSync();
      const drawing = camera.drawing();
      if (drawing !== lastDrawing) image = await toImage(drawing); // nothing to redraw while the cake rests
      lastDrawing = drawing;

      g.fillStyle = blend(night['--bg'], day, room);
      g.fillRect(0, 0, WIDTH, HEIGHT);
      g.drawImage(image, 0, 0, WIDTH, HEIGHT);
      signature(g, blend(night['--ink'], inkOn(day), room));
      if (withMoments) {
        const text = { opacity: fade, colour: inkOn(day), isCover };
        if (scene.lit) {
          caption(g, {
            title: cake.name,
            story: lineUnder(cake),
            colour: night['--ink'],
            opacity: 1,
            isCover,
          });
        } else if (moment !== undefined) {
          caption(g, { ...text, ...cake.moments[moment] });
        } else if (isEnd) caption(g, { ...text, title: cake.name, story: 'Made it through the year.' });
      }

      await video.add(i / FPS, 1 / FPS);
      onProgress?.((i + 1) / frames);
      // Let the page breathe, so that the progress bar moves and Cancel works
      if (i % 5 === 0) await new Promise((resolve) => setTimeout(resolve));
    }
    await output.finalize();
  } catch (error) {
    await output.cancel().catch(() => {});
    throw error;
  } finally {
    unmount(camera);
  }
  return new File([output.target.buffer], `cake-${cake.year}.mp4`, { type: 'video/mp4' });
}

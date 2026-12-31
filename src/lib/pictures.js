import { flushSync, mount, unmount } from 'svelte';
import Cake from '../components/Cake.svelte';
import { inkOn } from './colours.js';
import { turnTo } from './geometry.js';
import { charactersOf } from './text.js';
import { CREDIT, lineUnder } from './words.js';

// The three pictures a person can keep. Each one is drawn on a canvas around the same Cake
// component that the page shows.

// Draw a component off screen and turn it into an image
async function toImage(component, props) {
  const target = document.createElement('div');
  const drawn = mount(component, { target, props });
  flushSync();
  const svg = new XMLSerializer().serializeToString(target.querySelector('svg'));
  unmount(drawn);

  const image = new Image();
  image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  try {
    await image.decode();
  } catch {
    await new Promise((resolve) => {
      image.onload = image.onerror = resolve;
      setTimeout(resolve, 1500);
    });
  }
  return image;
}

async function blankCanvas(width, height, colour) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const g = canvas.getContext('2d');
  g.fillStyle = colour;
  g.fillRect(0, 0, width, height);
  try {
    await document.fonts.ready;
  } catch {}
  return { canvas, g };
}

const finished = async (canvas, details) => ({
  ...details,
  src: canvas.toDataURL('image/png'),
  blob: await new Promise((resolve) => canvas.toBlob(resolve, 'image/png')),
});

// The cake with its name, but none of the moments
export async function cakePicture(cake) {
  const image = await toImage(Cake, {
    cake,
    viewBox: '11 -45 378 472.5',
    width: 1080,
    height: 1350,
  });
  const { canvas, g } = await blankCanvas(1080, 1350, cake.look.background);
  g.drawImage(image, 0, 0, 1080, 1350);
  g.fillStyle = inkOn(cake.look.background);
  g.textAlign = 'center';
  const write = (text, y, size, font) => {
    do g.font = font.replace('SIZE', size + 'px');
    while (g.measureText(text).width > 960 && --size > 16);
    g.fillText(text, 540, y);
  };
  write(cake.name, 196, 114, '800 SIZE Grandstander,"Trebuchet MS",sans-serif');
  write(lineUnder(cake), 274, 46, '600 SIZE Figtree,system-ui,sans-serif');
  write(CREDIT, 1284, 32, '600 SIZE Figtree,system-ui,sans-serif');
  return finished(canvas, {
    kind: 'cake',
    filename: `cake-${cake.year}.png`,
    alt: 'Your cake with its name',
    message: 'Your moments are not on this one. Press and hold to save it, or take a screenshot.',
  });
}

export async function receiptPicture(cake, wish) {
  const image = await toImage(Cake, { cake, width: 1000, height: 1125 });
  const { canvas, g } = await blankCanvas(1080, 1920, cake.look.background);
  const count = cake.moments.length,
    rowHeight = Math.min(96, 640 / count),
    paperHeight = 430 + count * rowHeight + 330,
    paperTop = 1920 - paperHeight - 60,
    mono = 'px ui-monospace,Menlo,"Courier New",monospace';
  const scale = Math.min(1, (paperTop + 70) / 1000);
  g.drawImage(image, 540 - 500 * scale, paperTop + 90 - 1125 * scale, 1000 * scale, 1125 * scale);
  g.fillStyle = '#fffdf8';
  g.shadowColor = '#0004';
  g.shadowBlur = 30;
  g.beginPath();
  g.moveTo(110, paperTop);
  for (let x = 110; x < 970; x += 43) {
    g.lineTo(x + 21.5, paperTop + 18);
    g.lineTo(x + 43, paperTop);
  }
  g.lineTo(970, paperTop + paperHeight);
  for (let x = 970; x > 110; x -= 43) {
    g.lineTo(x - 21.5, paperTop + paperHeight - 18);
    g.lineTo(x - 43, paperTop + paperHeight);
  }
  g.closePath();
  g.fill();
  g.shadowBlur = 0;
  g.shadowColor = 'transparent';
  g.fillStyle = '#2b0a20';
  const write = (text, x, y, size, align, maxWidth, weight = '') => {
    g.textAlign = align;
    do g.font = weight + size + (weight.includes('800') ? 'px Grandstander,"Trebuchet MS",sans-serif' : mono);
    while (g.measureText(text).width > maxWidth && --size > 14);
    // Still too long at the smallest size, so leave out the end
    const letters = charactersOf(text);
    while (g.measureText(text).width > maxWidth && letters.pop()) text = letters.join('') + '…';
    g.fillText(text, x, y);
  };
  const dashedLine = (y) => {
    g.strokeStyle = '#2b0a20';
    g.lineWidth = 3;
    g.setLineDash([12, 10]);
    g.beginPath();
    g.moveTo(160, y);
    g.lineTo(920, y);
    g.stroke();
    g.setLineDash([]);
  };
  write(cake.name, 540, paperTop + 130, 74, 'center', 740, '800 ');
  write(cake.to ? lineUnder(cake) : '1 whole year, freshly cut', 540, paperTop + 190, 30, 'center', 740);
  write('01 Jan ' + cake.year, 160, paperTop + 260, 30, 'left', 360);
  write('31 Dec ' + cake.year, 920, paperTop + 260, 30, 'right', 360);
  dashedLine(paperTop + 300);
  cake.moments.forEach((moment, i) => {
    const y = paperTop + 300 + (i + 0.65) * rowHeight;
    write('1x', 160, y, 34, 'left', 60);
    write(moment.title, 235, y, Math.min(40, rowHeight * 0.5), 'left', 685, 'bold ');
  });
  const totalTop = paperTop + 300 + count * rowHeight + 20;
  dashedLine(totalTop);
  write('TOTAL', 160, totalTop + 66, 44, 'left', 300, 'bold ');
  write(count + ' moments', 920, totalTop + 66, 44, 'right', 440, 'bold ');
  if (!cake.to) {
    write(cake.year + 1 + ' slice', 160, totalTop + 122, 32, 'left', 360);
    write(wish ? 'wish made' : 'on order', 920, totalTop + 122, 32, 'right', 360);
  }
  // A pretend barcode
  for (let x = 160, seed = 7; x < 914; seed = (seed * 31 + 17) % 97) {
    const width = 3 + (seed % 8);
    g.fillRect(x, totalTop + 160, width, 90);
    x += width + 4 + (seed % 5);
  }
  write('Thank you, come again next year', 540, totalTop + 300, 28, 'center', 740);
  return finished(canvas, {
    kind: 'receipt',
    filename: `cake-receipt-${cake.year}.png`,
    alt: 'Bakery receipt with the list of moments',
    message: 'Press and hold the image to save it, or take a screenshot.',
  });
}

export async function voucherPicture(cake, wish) {
  const nextYear = cake.year + 1;
  const count = cake.moments.length;
  // Only next year's slice is left
  const image = await toImage(Cake, {
    cake,
    gone: new Set(cake.moments.keys()),
    turn: turnTo(cake, count),
    viewBox: '0 90 400 280',
    width: 900,
    height: 630,
  });
  const { canvas, g } = await blankCanvas(1080, 1350, cake.look.background);
  g.drawImage(image, 90, 20, 900, 630);
  g.fillStyle = '#fffdf8';
  g.shadowColor = '#0004';
  g.shadowBlur = 30;
  g.beginPath();
  g.moveTo(80, 660);
  g.lineTo(1000, 660);
  g.lineTo(1000, 1090);
  g.arc(1000, 1120, 30, -Math.PI / 2, Math.PI / 2, true);
  g.lineTo(1000, 1290);
  g.lineTo(80, 1290);
  g.lineTo(80, 1150);
  g.arc(80, 1120, 30, Math.PI / 2, -Math.PI / 2, true);
  g.closePath();
  g.fill();
  g.shadowBlur = 0;
  g.shadowColor = 'transparent';
  g.fillStyle = '#2b0a20';
  g.textAlign = 'center';
  g.font = '800 76px Grandstander,"Trebuchet MS",sans-serif';
  g.fillText('My wish for ' + nextYear, 540, 770);
  // Break the wish into lines, smaller and smaller until it fits the ticket
  let size = 54;
  let lines;
  let paragraphs = wish.split('\n');
  if (paragraphs.length > 8) paragraphs = [paragraphs.filter((text) => text.trim()).join(', ')]; // a list too tall for the ticket
  do {
    g.font = '600 ' + size + 'px Figtree,system-ui,sans-serif';
    lines = [];
    for (const paragraph of paragraphs) {
      let line = '';
      for (let word of paragraph.split(/\s+/)) {
        while (g.measureText(word).width > 800) {
          const letters = charactersOf(word);
          while (g.measureText(letters.join('')).width > 800) letters.pop();
          if (line) (lines.push(line), (line = ''));
          lines.push(letters.join(''));
          word = word.slice(letters.join('').length);
        }
        if (line && g.measureText(line + ' ' + word).width > 800) (lines.push(line), (line = word));
        else line = line ? line + ' ' + word : word;
      }
      lines.push(line);
    }
  } while (lines.length * size * 1.25 > 270 && --size > 18);
  lines.forEach((line, i) =>
    g.fillText(line, 540, 945 - (lines.length - 1) * size * 0.625 + i * size * 1.25 + size * 0.35),
  );
  g.strokeStyle = '#2b0a20';
  g.lineWidth = 3;
  g.setLineDash([12, 10]);
  g.beginPath();
  g.moveTo(130, 1120);
  g.lineTo(950, 1120);
  g.stroke();
  g.font = '800 46px Grandstander,"Trebuchet MS",sans-serif';
  g.fillText('Look back on 31 December ' + nextYear, 540, 1190);
  g.font = '400 30px Figtree,system-ui,sans-serif';
  g.fillText('Did it come true?', 540, 1244);
  return finished(canvas, {
    kind: 'voucher',
    filename: `wish-${nextYear}.png`,
    alt: `Your wish for ${nextYear}`,
    message: 'Press and hold the image to save it. Your wish is written on it, so think before you post it.',
  });
}

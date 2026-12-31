import { flushSync, mount, unmount } from 'svelte';
import Cake from '../components/Cake.svelte';
import CakeWithToppings from '../components/CakeWithToppings.svelte';
import { inkOn } from './colors.js';
import { turnTo } from './geometry.js';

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

export async function receiptPicture(cake, wish) {
  const im = await toImage(Cake, { cake, width: 1000, height: 1125 });
  const { canvas, g } = await blankCanvas(1080, 1920, cake.look.b);
  const n = cake.wins.length,
    st = Math.min(96, 640 / n),
    H = 430 + n * st + 330,
    y0 = 1920 - H - 60,
    mono = 'px ui-monospace,Menlo,"Courier New",monospace';
  const cs = Math.min(1, (y0 + 70) / 1000);
  g.drawImage(im, 540 - 500 * cs, y0 + 90 - 1125 * cs, 1000 * cs, 1125 * cs);
  g.fillStyle = '#fffdf8';
  g.shadowColor = '#0004';
  g.shadowBlur = 30;
  g.beginPath();
  g.moveTo(110, y0);
  for (let x = 110; x < 970; x += 43) {
    g.lineTo(x + 21.5, y0 + 18);
    g.lineTo(x + 43, y0);
  }
  g.lineTo(970, y0 + H);
  for (let x = 970; x > 110; x -= 43) {
    g.lineTo(x - 21.5, y0 + H - 18);
    g.lineTo(x - 43, y0 + H);
  }
  g.closePath();
  g.fill();
  g.shadowBlur = 0;
  g.shadowColor = 'transparent';
  g.fillStyle = '#2b0a20';
  const put = (t, x, y, z, al, w, b = '') => {
    g.textAlign = al;
    do g.font = b + z + (b.includes('800') ? 'px Grandstander,"Trebuchet MS",sans-serif' : mono);
    while (g.measureText(t).width > w && --z > 14);
    g.fillText(t, x, y);
  };
  const dash = (y) => {
    g.strokeStyle = '#2b0a20';
    g.lineWidth = 3;
    g.setLineDash([12, 10]);
    g.beginPath();
    g.moveTo(160, y);
    g.lineTo(920, y);
    g.stroke();
    g.setLineDash([]);
  };
  put(cake.name, 540, y0 + 130, 74, 'center', 740, '800 ');
  put('1 whole year, freshly cut', 540, y0 + 190, 30, 'center', 740);
  put('01 Jan ' + cake.year, 160, y0 + 260, 30, 'left', 360);
  put('31 Dec ' + cake.year, 920, y0 + 260, 30, 'right', 360);
  dash(y0 + 300);
  cake.wins.forEach((w, i) => {
    const y = y0 + 300 + (i + 0.65) * st;
    put('1x', 160, y, 34, 'left', 60);
    put(w.t, 235, y, Math.min(40, st * 0.5), 'left', 685, 'bold ');
  });
  const y1 = y0 + 300 + n * st + 20;
  dash(y1);
  put('TOTAL', 160, y1 + 66, 44, 'left', 300, 'bold ');
  put(n + ' moments', 920, y1 + 66, 44, 'right', 440, 'bold ');
  put(cake.year + 1 + ' slice', 160, y1 + 122, 32, 'left', 360);
  put(wish ? 'voucher issued' : 'on order', 920, y1 + 122, 32, 'right', 360);
  for (let x = 160, k = 7; x < 914; k = (k * 31 + 17) % 97) {
    const w = 3 + (k % 8);
    g.fillRect(x, y1 + 160, w, 90);
    x += w + 4 + (k % 5);
  }
  put('Thank you, come again next year', 540, y1 + 300, 28, 'center', 740);
  return finished(canvas, {
    kind: 'receipt',
    filename: `cake-receipt-${cake.year}.png`,
    alt: 'Bakery receipt with the list of moments',
    message: 'Press and hold the image to save it, or take a screenshot.',
  });
}

export async function titlesPicture(cake) {
  const n = cake.wins.length;
  const st = Math.min(140, 760 / n);
  const y0 = 1080 + (760 - n * st) / 2;
  const rad = st * 0.42;
  const im = await toImage(CakeWithToppings, { cake, top: y0, spacing: st, radius: rad });
  const { canvas, g } = await blankCanvas(1080, 1920, cake.look.b);
  g.drawImage(im, 0, 0, 1080, 1920);
  g.fillStyle = inkOn(cake.look.b);
  let z = 96;
  g.textAlign = 'center';
  do g.font = '800 ' + z + 'px Grandstander,"Trebuchet MS",sans-serif';
  while (g.measureText(cake.name).width > 940 && --z > 30);
  g.fillText(cake.name, 540, 200);
  g.textAlign = 'left';
  const X = 170 + rad + 30,
    W = 1000 - X;
  cake.wins.forEach((w, i) => {
    let s = Math.min(50, st * 0.5),
      ls;
    const wrap = () => {
      ls = [];
      let l = '';
      for (const p of w.t.split(/\s+/)) {
        if (l && g.measureText(l + ' ' + p).width > W) (ls.push(l), (l = p));
        else l = l ? l + ' ' + p : p;
      }
      ls.push(l);
    };
    do {
      g.font = '700 ' + s + 'px Figtree,system-ui,sans-serif';
      wrap();
    } while ((ls.length * s * 1.12 > st * 0.92 || ls.some((l) => g.measureText(l).width > W)) && --s > 16);
    ls.forEach((l, k) =>
      g.fillText(l, X, y0 + (i + 0.5) * st - (ls.length - 1) * s * 0.56 + k * s * 1.12 + s * 0.35),
    );
  });
  return finished(canvas, {
    kind: 'titles',
    filename: `cake-${cake.year}.png`,
    alt: 'Your cake with the title of each moment',
    message: 'Titles only, no stories. Press and hold to save it, or take a screenshot.',
  });
}

export async function voucherPicture(cake, wish) {
  const y = cake.year + 1;
  const n = cake.wins.length;
  // Only next year's slice is left
  const im = await toImage(Cake, {
    cake,
    gone: new Set(cake.wins.keys()),
    turn: turnTo(cake, n),
    viewBox: '0 90 400 280',
    width: 900,
    height: 630,
  });
  const { canvas, g } = await blankCanvas(1080, 1350, cake.look.b);
  g.drawImage(im, 90, 20, 900, 630);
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
  g.fillText('1 slice of ' + y, 540, 770);
  let z = 54,
    ls;
  do {
    g.font = '600 ' + z + 'px Figtree,system-ui,sans-serif';
    ls = [];
    for (const p of wish.split('\n')) {
      let l = '';
      for (let w of p.split(/\s+/)) {
        while (g.measureText(w).width > 800) {
          let n = w.length;
          while (g.measureText(w.slice(0, n)).width > 800) n--;
          if (l) (ls.push(l), (l = ''));
          ls.push(w.slice(0, n));
          w = w.slice(n);
        }
        if (l && g.measureText(l + ' ' + w).width > 800) (ls.push(l), (l = w));
        else l = l ? l + ' ' + w : w;
      }
      ls.push(l);
    }
  } while (ls.length * z * 1.25 > 270 && --z > 18);
  ls.forEach((l, i) => g.fillText(l, 540, 945 - (ls.length - 1) * z * 0.625 + i * z * 1.25 + z * 0.35));
  g.strokeStyle = '#2b0a20';
  g.lineWidth = 3;
  g.setLineDash([12, 10]);
  g.beginPath();
  g.moveTo(130, 1120);
  g.lineTo(950, 1120);
  g.stroke();
  g.font = '800 46px Grandstander,"Trebuchet MS",sans-serif';
  g.fillText('Redeem on 31 December ' + y, 540, 1190);
  g.font = '400 30px Figtree,system-ui,sans-serif';
  g.fillText('Good for one wish that came true', 540, 1244);
  return finished(canvas, {
    kind: 'voucher',
    filename: `voucher-${y}.png`,
    alt: `Voucher for ${y} with your wish`,
    message: 'Press and hold the image to save it. Your wish is written on it, so think before you post it.',
  });
}

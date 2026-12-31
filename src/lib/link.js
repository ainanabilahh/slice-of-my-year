import { deflateSync, inflateSync, strFromU8, strToU8 } from 'fflate';
import { clean } from './storage.js';

// Link: the cake lives after the #, which browsers never send to a server.
// #c... is squeezed, then written in letters and digits with a dash after every 40. WhatsApp on iPhone needs both:
// it cut the older links at the =, and it does not link a run of about 300 letters without a break.
// #k=... is the first version. Nothing makes these any more, but the ones people shared must still open.

// Words that many cakes share, so that links can leave them out. Changing this breaks every #c link.
const COMMON = strToU8(
  ' the and my to in for with of a new year first got job moved house home trip learned finished started made friends' +
    'laptop","mountain","house","fish","note","coffee","book","plane","plant","cup","heart","star","' +
    '"#a8622c","#f8e3c2","#8ed3c7","coklat","#d08a4e","#fff0da","#f26b4e","#4a63d8","#eef1ff","#ffe27a","ube",' +
    '"#e8c93a","#fffbe0","#7cc4f5","#5fae57","#f7fbe4","#ffcf9e","pandan",""],["' +
    '[1,"Slice of my 2027",2027,[1,"Slice of my 2026",2026,"#f4709b","#fff1f3","#ffd23f","vanila",[["cup","',
);
const LONGEST = 12000;

const DIGITS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

// Bytes as one very large number, written in base 62. The 1 in front keeps any zeros at the start.
function toText(bytes) {
  let number = BigInt('0x01' + Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join(''));
  let text = '';
  for (; number; number /= 62n) text = DIGITS[number % 62n] + text;
  return text.match(/.{1,40}/g).join('-');
}
function toBytes(text) {
  let number = 0n;
  for (const digit of text.replaceAll('-', '')) {
    const value = DIGITS.indexOf(digit);
    if (value < 0) throw new Error('Not a cake link');
    number = number * 62n + BigInt(value);
  }
  const pairs = number.toString(16).slice(1).match(/../g);
  return Uint8Array.from(pairs, (pair) => parseInt(pair, 16));
}

const toList = (cake) => [
  1,
  cake.name,
  cake.year,
  cake.look.frosting,
  cake.look.side,
  cake.look.background,
  cake.look.sponge,
  cake.moments.map((moment) => [moment.topping, moment.title, moment.story]),
  // These came later, so older links do not have them
  ...(cake.line || cake.to ? [cake.line] : []),
  ...(cake.to ? [cake.to, cake.from] : []),
];
const fromList = (list) =>
  list[0] === 1
    ? clean({
        name: list[1],
        year: list[2],
        look: { frosting: list[3], side: list[4], background: list[5], sponge: list[6] },
        moments: list[7].map(([topping, title, story]) => ({ topping, title, story })),
        line: list[8],
        to: list[9],
        from: list[10],
      })
    : null;

const fromBase64 = (text) =>
  Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (character) => character.charCodeAt(0));

export const pack = (cake) =>
  '#c' + toText(deflateSync(strToU8(JSON.stringify(toList(cake))), { level: 9, dictionary: COMMON }));

export function unpack(hash) {
  if (hash.length > LONGEST) return null;
  try {
    if (hash.startsWith('#k=')) return fromList(JSON.parse(strFromU8(fromBase64(hash.slice(3)))));
    if (!hash.startsWith('#c')) return null;
    const list = inflateSync(toBytes(hash.slice(2)), { out: new Uint8Array(LONGEST), dictionary: COMMON });
    return fromList(JSON.parse(strFromU8(list)));
  } catch {
    return null;
  }
}
export const fromLink = () => unpack(location.hash);

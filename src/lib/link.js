import { clean } from './storage.js';

// Link: the cake lives in #k=..., never sent to a server
export const pack = (c) => {
  const b = new TextEncoder().encode(
    JSON.stringify([
      1,
      c.name,
      c.year,
      c.look.f,
      c.look.s,
      c.look.b,
      c.look.g,
      c.wins.map((w) => [w.k, w.t, w.s]),
    ]),
  );
  return btoa(String.fromCharCode(...b))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
};
export const unpack = (s) => {
  try {
    const a = JSON.parse(
      new TextDecoder().decode(
        Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)),
      ),
    );
    return a[0] === 1
      ? clean({
          name: a[1],
          year: a[2],
          look: { f: a[3], s: a[4], b: a[5], g: a[6] },
          wins: a[7].map((w) => ({ k: w[0], t: w[1], s: w[2] })),
        })
      : null;
  } catch {
    return null;
  }
};
export const fromLink = () =>
  location.hash.startsWith('#k=') && location.hash.length < 12000 ? unpack(location.hash.slice(3)) : null;

export const rgb = (h) => [1, 3, 5].map((p) => parseInt(h.slice(p, p + 2), 16));
export const tone = (h, f) =>
  '#' +
  rgb(h)
    .map((c) =>
      Math.round(f < 0 ? c * (1 + f) : c + (255 - c) * f)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
export const lum = (h) =>
  rgb(h)
    .map((c) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);
export const inkOn = (h) => {
  const l = lum(h);
  return 1.05 / (l + 0.05) > (l + 0.05) / (lum('#2b0a20') + 0.05) ? '#ffffff' : '#2b0a20';
};

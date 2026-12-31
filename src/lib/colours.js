// Colours are written as #rrggbb everywhere
export const rgb = (hex) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));

// Lighter for amounts above 0, darker for amounts below
export const tone = (hex, amount) =>
  '#' +
  rgb(hex)
    .map((channel) =>
      Math.round(amount < 0 ? channel * (1 + amount) : channel + (255 - channel) * amount)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');

// How bright a colour looks, from 0 to 1, by the WCAG formula
export const luminance = (hex) =>
  rgb(hex)
    .map((channel) => channel / 255)
    .map((channel) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4))
    .reduce((total, channel, i) => total + channel * [0.2126, 0.7152, 0.0722][i], 0);

// White or dark text, whichever is easier to read
export const inkOn = (hex) => {
  const background = luminance(hex) + 0.05;
  return 1.05 / background > background / (luminance('#2b0a20') + 0.05) ? '#ffffff' : '#2b0a20';
};

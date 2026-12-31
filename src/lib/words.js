// The line under the title, on the page and in the video, until someone writes their own
export const TAGLINE = 'My year, one slice at a time';

// A cake made for someone says who it is for instead
export const lineUnder = ({ to, from, line }) =>
  to ? `For ${to}${from ? `, from ${from}` : ''}` : line || TAGLINE;

// Small print at the bottom of every video, so that people can find the page
export const CREDIT = 'slice-of-my-year.netlify.app';

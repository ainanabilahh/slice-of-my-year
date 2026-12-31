// Each drawing is SVG that stands on 0,0 and goes upwards
export const TOPPINGS = {
  plane: {
    name: 'Plane',
    drawing:
      '<path d="M0 0V-16" stroke="#8d5b3d" stroke-width="3"/><path d="M-28-24Q-26-32-14-31L14-34Q28-34 29-27Q28-21 14-20L-16-18Q-26-18-28-24Z" fill="#fff"/><path d="M-27-26l-7-14h8l8 9z" fill="#2f7de1"/><path d="M-4-26L-14-9h9L10-25z" fill="#2f7de1"/><path d="M18-31q7 0 9 4h-10z" fill="#9fd4ff"/><g fill="#3b0d2b"><circle cx="-8" cy="-28" r="1.6"/><circle cx="-1" cy="-28.500" r="1.600"/><circle cx="6" cy="-29" r="1.600"/></g>',
  },
  laptop: {
    name: 'Laptop',
    drawing:
      '<rect x="-20" y="-36" width="40" height="28" rx="3" fill="#4b5563"/><rect x="-17" y="-33" width="34" height="22" fill="#a7f0e0"/><path d="M-7-27l-5 5 5 5M7-27l5 5-5 5M2-28l-4 12" fill="none" stroke="#114b5f" stroke-width="2.500"/><path d="M-20-8h40l6 8h-52z" fill="#d5dbe3"/><path d="M-6-3h12l1 2h-14z" fill="#98a2b0"/>',
  },
  heart: {
    name: 'Heart',
    drawing:
      '<path d="M0 0V-14" stroke="#8d5b3d" stroke-width="3"/><path d="M0-8C-34-28-20-50-6-44Q-1-42 0-37Q1-42 6-44C20-50 34-28 0-8Z" fill="#cf1d4b" stroke="#fff" stroke-width="2.500"/><path d="M-14-37q3-5 8-3" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
  },
  book: {
    name: 'Book',
    drawing:
      '<path d="M-26-30Q-12-37 0-28Q12-37 26-30V-4Q12-10 0-2Q-12-10-26-4Z" fill="#1f8a70"/><path d="M-23-32Q-11-38 0-30V-5Q-11-13-23-7Z" fill="#fff"/><path d="M23-32Q11-38 0-30V-5Q11-13 23-7Z" fill="#efe3d0"/><path d="M-18-27q7-3 13 1M-18-20q7-3 13 1M18-27q-7-3-13 1M18-20q-7-3-13 1" fill="none" stroke="#a78b73" stroke-width="1.800"/>',
  },
  mountain: {
    name: 'Mountain',
    drawing:
      '<path d="M-30 0L-10-30L0-16L10-42L32 0Z" fill="#3f8f5b"/><path d="M10-42L32 0H12Z" fill="#2b6b43"/><path d="M10-42l-6 15 5-3 4 5 4-4 3 3z" fill="#fff"/><path d="M10-42v-13" stroke="#3b0d2b" stroke-width="2"/><path d="M10-56l13 5-13 5z" fill="#ff4f7b"/>',
  },
  star: {
    name: 'Star',
    drawing:
      '<path d="M0 0V-14" stroke="#8d5b3d" stroke-width="3"/><path d="M0-50l6.500 13.500 15 2-11 10 3 15L0-17l-13.500 7.500 3-15-11-10 15-2z" fill="#ffb800" stroke="#ffe28a" stroke-width="2" stroke-linejoin="round"/>',
  },
  house: {
    name: 'House',
    drawing:
      '<path d="M-20 0V-24H20V0Z" fill="#fff0d8"/><path d="M4 0V-24H20V0Z" fill="#ead2ae"/><path d="M-27-22L0-46L27-22Z" fill="#2f7de1"/><rect x="-6" y="-15" width="11" height="15" fill="#8d3b56"/><rect x="-17" y="-18" width="8" height="8" fill="#9fd4ff"/>',
  },
  plant: {
    name: 'Plant',
    drawing:
      '<path d="M0-14V-36" stroke="#2b6b43" stroke-width="3"/><path d="M0-24Q-22-22-22-42Q-2-42 0-24ZM0-30Q20-28 21-48Q1-48 0-30Z" fill="#4caf6a"/><path d="M-13-16H13L9 0H-9Z" fill="#d9713c"/><path d="M-15-19h30v6h-30z" fill="#ee8a52"/>',
  },
  cup: {
    name: 'Trophy',
    drawing:
      '<path d="M-15-44H15Q15-20 0-17Q-15-20-15-44Z" fill="#ffb800"/><path d="M-15-40q-11 0-8 9 2 5 11 6M15-40q11 0 8 9-2 5-11 6" fill="none" stroke="#e09a00" stroke-width="3.500"/><path d="M-3-18h6v9h-6z" fill="#e09a00"/><path d="M-12-9h24v9h-24z" fill="#8d3b56"/><path d="M-9-40q0 10 5 15" fill="none" stroke="#fff3b8" stroke-width="3"/>',
  },
  fish: {
    name: 'Fish',
    drawing:
      '<path d="M0 0V-14" stroke="#8d5b3d" stroke-width="3"/><path d="M-24-25Q-6-44 14-26L28-38V-12L14-24Q-6-6-24-25Z" fill="#2f9fd8"/><path d="M-24-25Q-6-14 14-25Q-6-6-24-25Z" fill="#bfe9ff"/><circle cx="-13" cy="-28" r="2.500" fill="#3b0d2b"/>',
  },
  note: {
    name: 'Music',
    drawing:
      '<path d="M-10-8V-42L16-48V-14" fill="none" stroke="#7a3bd1" stroke-width="5"/><path d="M-10-42L16-48v8l-26 6z" fill="#7a3bd1"/><ellipse cx="-15" cy="-7" rx="8" ry="6" fill="#7a3bd1"/><ellipse cx="11" cy="-13" rx="8" ry="6" fill="#7a3bd1"/>',
  },
  coffee: {
    name: 'Coffee',
    drawing:
      '<path d="M-15-28H13L10 0H-12Z" fill="#fff"/><path d="M12-24q12-1 9 9-2 7-11 6" fill="none" stroke="#fff" stroke-width="4"/><ellipse cx="-1" cy="-28" rx="14" ry="4.500" fill="#7b4a2d"/><path d="M-6-36q-4-5 0-9t0-9M4-36q-4-5 0-9t0-9" fill="none" stroke="#e8d5df" stroke-width="2.500"/>',
  },
};

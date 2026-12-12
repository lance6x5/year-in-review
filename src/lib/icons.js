// Original line icons on a 24x24 grid, stored as SVG path data.
// Used both in the UI (inline <svg>) and on the card canvas (Path2D), always stroked.

export const ICONS = {
  route: 'M6 21a2 2 0 1 0 0-4a2 2 0 1 0 0 4zM18 7a2 2 0 1 0 0-4a2 2 0 1 0 0 4zM6 17v-5a4 4 0 0 1 4-4h4M18 7v5a4 4 0 0 1-4 4h-4',
  pulse: 'M3 12h4l2-5 4 10 2-5h6',
  flag: 'M5 21V4M5 4h12l-2 4 2 4H5',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
  flame: 'M12 22c4 0 7-2.8 7-6.8 0-3.6-2.4-5.8-4-8.2-.6 2-1.6 3-3 3.6.4-3-1-6-3.5-8.6C8.6 6 5 9 5 15.2 5 19.2 8 22 12 22z',
  clock: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM12 7v5l3.5 2',
  book: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5M8 7h7',
  pages: 'M7 3h8l4 4v14H7zM15 3v4h4M10 12h6M10 16h6',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  tag: 'M3 12V4h8l10 10-8 8zM7.5 9a1.5 1.5 0 1 0 0-3a1.5 1.5 0 1 0 0 3z',
  globe: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18',
  pin: 'M12 21s-6-6.2-6-11a6 6 0 0 1 12 0c0 4.8-6 11-6 11zM12 7.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5z',
  plane: 'M2 12l19-8-5 17-4-7zM12 14l4-5',
  heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
  home: 'M3 11l9-7 9 7M5 10v10h14V10M10 20v-5h4v5',
  sparkle: 'M12 3l1.8 5.7 5.7 1.8-5.7 1.8L12 18l-1.8-5.7-5.7-1.8 5.7-1.8z',
  users: 'M9 11a3.5 3.5 0 1 0 0-7a3.5 3.5 0 1 0 0 7zM2 20c0-3.5 3-6 7-6s7 2.5 7 6M16 4.5a3.5 3.5 0 0 1 0 6.8M18 14c2.4.6 4 2.8 4 6',
  rocket: 'M12 3c3 2 5 5.5 5 9.5L15 17H9l-2-4.5C7 8.5 9 5 12 3zM12 10.5a1.5 1.5 0 1 0 0-3a1.5 1.5 0 1 0 0 3zM9 17l-2 4M15 17l2 4',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.9.7 1.5 1.7 1.5 2.6V17h4v-.5c0-.9.6-1.9 1.5-2.6A6 6 0 0 0 12 3z',
  trophy: 'M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 21h8M9 18h6',
  gem: 'M6 4h12l3 5-9 11L3 9zM3 9h18M9 4l3 16M15 4l-3 16',
  box: 'M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10',
  hourglass: 'M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9',
  calendar: 'M4 6h16v15H4zM4 10h16M8 3v5M16 3v5',
  quote: 'M5 18c0-5 2-8 5-9v3c-1.5.6-2 2-2 3h2v3zM14 18c0-5 2-8 5-9v3c-1.5.6-2 2-2 3h2v3z',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  // interface icons (same 24px grid, same 2px stroke)
  arrowRight: 'M5 12h14M13 6l6 6-6 6',
  arrowLeft: 'M19 12H5M11 6l-6 6 6 6',
  check: 'M5 12.5l4.5 4.5L19 7',
  download: 'M12 4v11M7 10l5 5 5-5M5 20h14',
  share: 'M12 15V4M8 8l4-4 4 4M6 12v7a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-7',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  undo: 'M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3',
  shuffle: 'M3 7h3c5 0 7 10 12 10h3M18 14l3 3-3 3M3 17h3c2 0 3.5-1.6 4.8-3.5M13.2 9.5C14.5 7.6 16 7 18 7h3M18 4l3 3-3 3',
  replay: 'M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  plus: 'M12 5v14M5 12h14',
  leaf: 'M5 19c0-8 5-14 15-15-1 10-7 15-15 15zM5 19l8-8'
};

export function iconPath(name) {
  return ICONS[name] || ICONS.sparkle;
}

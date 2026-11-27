// Output sizes. Dimensions are the exported PNG size in pixels.
export const FORMATS = [
  { id: 'story', name: 'Story', hint: '1080 × 1920 · stories and status updates', width: 1080, height: 1920 },
  { id: 'square', name: 'Square', hint: '1080 × 1080 · posts and messages', width: 1080, height: 1080 },
  { id: 'landscape', name: 'Landscape', hint: '1200 × 627 · LinkedIn and link previews', width: 1200, height: 627 }
];

export const DEFAULT_FORMAT = 'story';

export function getFormat(id) {
  return FORMATS.find((f) => f.id === id) || FORMATS[0];
}

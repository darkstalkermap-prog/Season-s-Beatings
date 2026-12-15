// Hand-drawn on a 24px grid. All icons inherit the control's foreground colour.
const shapes = {
  touch: '<path d="M6 11V5a3 3 0 0 1 6 0v4l6 1q4 1 3 5l-2 7H9l-7-8q-1-4 2-3l3 3M12 9v3m3-2v3m3-2v3"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2q-9 10 0 20 9-10 0-20Z"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M5 16H3V3h13v2"/>',
  cube: '<path d="M12 1 22 6.5V17.5L12 23 2 17.5V6.5ZM2 6.5 12 12 22 6.5M12 12v11"/>',
  zoom: '<circle cx="10" cy="10" r="7"/><path d="M15 15 22 22M7 10h6m-3-3v6"/>',
  keyboard:
    '<rect x="1" y="5" width="22" height="14" rx="2"/><path d="M5 9h.1m3.4 0h.1m3.4 0h.1m3.4 0h.1m3.4 0h.1M5 12h.1m3.4 0h.1m3.4 0h.1m3.4 0h.1m3.4 0h.1M8 15h8"/>',
  play: '<path fill="currentColor" stroke="none" d="M4 3q0-2 2-1l16 9q2 1 0 2L6 22q-2 1-2-1Z"/>',
  swords:
    '<path d="M3 3l4 1 12 13-2 2L4 7zM14 20l6-6m-2 4 4 4M3 22l9-10M4 14l6 6m-4-4 4-5m3-3 4-4 4-1-1 4-5 5"/>',
  people:
    '<g stroke="none" fill="currentColor"><circle cx="8" cy="7" r="4"/><path d="M0 20q0-8 8-8t8 8v1H0zM13 4a4 4 0 1 1 0 6q1.8-3 0-6M14 13q9-2 10 7v1h-6q0-5-4-8"/></g>',
  book: '<path d="M2 4q5-2 10 1 5-3 10-1v16q-4-2-10 1-6-3-10-1zm10 1v16M5.5 8l3 .5m7 0 3-.5m-13 4 3 .5m7 0 3-.5"/>',
  settings:
    '<path fill="currentColor" fill-rule="evenodd" stroke="none" d="M9 1h6l.6 3 2 .9 2.6-1.3 2.9 5-2.5 2v2.8l2.5 2-2.9 5-2.6-1.3-2 .9-.6 3H9l-.6-3-2-.9-2.6 1.3-2.9-5 2.5-2v-2.8l-2.5-2 2.9-5 2.6 1.3 2-.9ZM8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0"/>',
  audio: '<path fill="currentColor" d="M2 9h4l5-5v16l-5-5H2Z"/><path d="M15 8q4 4 0 8m3-11q7 7 0 14"/>',
  mute: '<path fill="currentColor" d="M2 9h4l5-5v16l-5-5H2Z"/><path d="m16 9 6 6m0-6-6 6"/>',
  full: '<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  exit: '<path d="M9 3v6H3m12-6v6h6m0 6h-6v6M3 15h6v6"/>',
  back: '<path d="M21 12H3m8-8-8 8 8 8"/>',
  close: '<path d="M5 5l14 14m0-14L5 19"/>',
  arrow: '<path stroke-width="3" d="m9 5 7 7-7 7"/>',
  double: '<path stroke-width="3.8" stroke-linecap="square" d="m4 5 7 7-7 7m10-14 7 7-7 7"/>',
  snow: '<path d="M12 1v22M9 3l3 3 3-3M9 21l3-3 3 3M2.5 6.5l19 11M3 10l4-1-1-4m15 9-4 1 1 4M2.5 17.5l19-11M3 14l4 1-1 4m15-9-4-1 1-4"/>',
  pad: '<path d="M7 6h10q4 0 5 8t-6 2H8q-7 6-6-2T7 6ZM6 11h4m-2-2v4m7-1h.1m2.9-2h.1"/>',
  pause: '<path stroke-width="5" stroke-linecap="butt" d="M7 3v18M17 3v18"/>',
  heart: '<path stroke="none" fill="currentColor" d="M12 22 2.5 13C-4 5.5 6-2 12 5 18-2 28 5.5 21.5 13Z"/>',
  bolt: '<path fill="currentColor" d="m14 2-11 12h7L9 22l12-13h-8z"/>',
  check: '<path stroke-width="3" d="m4 12 5 5L20 6"/>',
  replay: '<path d="M3 5v6h6m-6 0a9 9 0 1 1 1 6"/>',
  star: '<path fill="currentColor" stroke="none" d="M0 12Q11 11 12 0q1 11 12 12-11 1-12 12Q11 13 0 12"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  home: '<path d="m2 11 10-9 10 9M5 9v12h5v-7h4v7h5V9"/>',
  up: '<path d="M12 21V3m-8 8 8-8 8 8"/>',
  left: '<path d="m15 5-7 7 7 7"/>',
  crown: '<path fill="currentColor" d="M2 6l5 5 5-8 5 8 5-5-2 11H4Z"/><path d="M5 21h14"/>',
}
export type Icon = keyof typeof shapes
export function icon(name: Icon) {
  return `<svg aria-hidden="true" class="icon i-${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">${shapes[name]}</svg>`
}

// Shared, single-stroke symbols for the navigation, stove and gallery.
const shapes = {
  globe: '<circle cx="12" cy="12" r="9.5"/><path d="M2.8 12h18.4M12 2.5c5.4 5.1 5.4 13.9 0 19-5.4-5.1-5.4-13.9 0-19Z"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  present: '<rect x="2" y="3" width="20" height="14" rx="2.5"/><path d="m10 7 5 3-5 3ZM12 17v4m-4 0h8"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  cube: '<path d="m11 2.5-8 4.4v10.2l9 5 9-5V6.9l-8-4.4a2 2 0 0 0-2 0ZM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5"/>',
  scan: '<path d="M3 8V5a2 2 0 0 1 2-2h3m8 0h3a2 2 0 0 1 2 2v3m0 8v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3M1.5 12h21M7 9V7.5l5-2.3 5 2.3V9m0 6v1.5l-5 2.3-5-2.3V15"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7l10-5Zm-10 10 10 5 10-5M2 17l10 5 10-5"/>',
  size: '<path d="M6 7h15v14H6zM2 7v14m-1-14h2M1 21h2m3-18h15M6 2v2m15-2v2M6 16h5v5"/>',
  cylinder: '<ellipse cx="12" cy="5" rx="7.7" ry="3"/><path d="M4.3 5v14c0 4 15.4 4 15.4 0V5M8 11h.1m3.9.5h.1M16 11h.1M8 15h.1m3.9.5h.1M16 15h.1M8 18.5h.1m3.9.5h.1m3.9-.5h.1"/>',
  ring: '<ellipse cx="12" cy="12" rx="9" ry="9"/><ellipse cx="12" cy="12" rx="5" ry="5"/><path d="M3 21 21 3"/>',
  wind: '<path d="M2 8h10a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3m-12 7h9a3 3 0 1 1-3 3"/>',
  leaf: '<path d="M20.5 3C15 7 6 3 4 12c-1.5 7 7.5 12 13 5 3-4 4-9 3.5-14ZM2 22c3-6 7-8 13-12"/>',
  expand: '<path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M3 16v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3"/>',
  flame: '<path d="M11 2c7 6 3 9 6 10 1-1 2-3 2-4 6 10-2 14-7 14S-1 16 6 8c0 3 1 4 2 4 0-4 4-5 3-10Z"/><path d="M12 22c-5-2-2-6 0-8 2 2 5 6 0 8Z"/>',
  compare: '<path d="m7 8-4 4 4 4m10-8 4 4-4 4M12 5v14"/>',
};

export function icon(name) {
  return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[name]}</svg>`;
}
export function renderIcons() {
  document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });
}

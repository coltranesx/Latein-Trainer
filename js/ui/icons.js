const SVG = 'http://www.w3.org/2000/svg';

const PATHS = {
  settings: [
    'M4 7h10M18 7h2M4 17h2M10 17h10',
    'M16 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
    'M8 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
  ],
  soundOn: ['M11 5 6 9H3v6h3l5 4V5Z', 'M15 9a4 4 0 0 1 0 6', 'M18 6a8 8 0 0 1 0 12'],
  soundOff: ['M11 5 6 9H3v6h3l5 4V5Z', 'm16 9 5 6', 'm21 9-5 6'],
  close: ['m6 6 12 12', 'm18 6-12 12'],
  correct: ['m5 13 4 4L19 7'],
  wrong: ['m6 6 12 12', 'm18 6-12 12'],
  partial: ['m3 13 4 4 8-9', 'm12 16 1 1 8-9'],
  unknown: [
    'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z',
    'M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.7',
    'M12 16.5v.2',
  ],
  timeout: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 7v5l3 2'],
  passed: ['m6 6 6 6-6 6', 'm13 6 6 6-6 6'],
};

/** Decorative line icon; the accessible name belongs on the parent. @param {keyof typeof PATHS} name */
export function icon(name) {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', 'icon');
  svg.setAttribute('aria-hidden', 'true');
  for (const d of PATHS[name]) {
    const path = document.createElementNS(SVG, 'path');
    path.setAttribute('d', d);
    svg.append(path);
  }
  return svg;
}

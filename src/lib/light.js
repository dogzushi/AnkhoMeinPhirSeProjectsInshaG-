// The light of the room for every moment of the day.
// The clock picks two rows of the table, and the light is mixed between them.
// So nothing jumps: the sun climbs, turns gold, goes red, and the moon takes over.

// Each row: hour, sun x and y (%), angle of the beams, glow, soft glow, colour of the beams,
// strength of the sun, strength of the shade, strength of the moon,
// colour and strength of the glow left at dawn and dusk, tint at the top, tint at the bottom
const LIGHT = [
  [0, 104, 60, 118, [255, 170, 150], [255, 196, 180], [255, 214, 200], 0, 1, 1, [255, 160, 150], 0, [60, 60, 130, 0], [60, 60, 130, 0]],
  [4.4, 106, 66, 116, [255, 160, 150], [255, 190, 180], [255, 214, 200], 0, 1, 1, [255, 160, 150], 0, [90, 90, 160, 0], [90, 90, 160, 0]],
  [5.98, 108, 62, 116, [255, 160, 140], [255, 190, 170], [255, 214, 196], 0.6, 0.9, 0.42, [255, 164, 146], 0.8, [150, 150, 206, 0.16], [226, 160, 176, 0.14]],
  [6.02, 108, 58, 118, [255, 158, 132], [255, 192, 168], [255, 216, 192], 0.72, 0.85, 0.42, [255, 164, 146], 0.8, [128, 138, 190, 0.26], [236, 168, 160, 0.16]],
  [7.2, 106, 26, 138, [255, 178, 104], [255, 200, 140], [255, 224, 176], 0.9, 0.95, 0, [255, 164, 146], 0, [170, 176, 206, 0.1], [244, 196, 170, 0.08]],
  [8.4, 104, 4, 155, [255, 186, 76], [255, 198, 104], [255, 228, 166], 1, 1, 0, [255, 150, 110], 0, [255, 214, 160, 0], [255, 214, 160, 0]],
  [10, 102, 0, 158, [255, 190, 86], [255, 202, 116], [255, 230, 172], 1, 0.9, 0, [255, 150, 110], 0, [255, 244, 220, 0.03], [255, 244, 220, 0.03]],
  [12.5, 86, -14, 172, [255, 224, 164], [255, 230, 184], [255, 244, 214], 0.85, 0.42, 0, [255, 150, 110], 0, [255, 252, 242, 0.13], [255, 248, 232, 0.1]],
  [14.6, 96, -2, 160, [255, 208, 128], [255, 216, 150], [255, 236, 190], 0.95, 0.65, 0, [255, 150, 110], 0, [255, 240, 210, 0.05], [255, 236, 204, 0.05]],
  [16.4, 105, 32, 130, [255, 160, 58], [255, 182, 92], [255, 214, 140], 1, 1, 0, [255, 140, 90], 0, [255, 176, 92, 0.09], [240, 150, 80, 0.1]],
  [17.4, 107, 56, 114, [255, 122, 58], [255, 156, 96], [255, 190, 130], 1, 1, 0, [255, 130, 90], 0, [214, 118, 96, 0.17], [206, 104, 84, 0.18]],
  [17.98, 108, 72, 106, [246, 104, 78], [240, 140, 118], [255, 178, 146], 0.85, 1, 0.35, [255, 128, 96], 0.95, [140, 92, 134, 0.32], [150, 84, 100, 0.28]],
  [18.02, 108, 72, 106, [246, 104, 78], [240, 140, 118], [255, 178, 146], 0.85, 1, 0.35, [255, 128, 96], 0.95, [120, 84, 150, 0.26], [150, 84, 120, 0.2]],
  [19.2, 108, 76, 104, [230, 110, 110], [230, 150, 150], [255, 190, 180], 0, 1, 0.8, [240, 124, 124], 0.4, [84, 70, 150, 0.14], [100, 70, 130, 0.12]],
  [20.4, 104, 60, 118, [255, 170, 150], [255, 196, 180], [255, 214, 200], 0, 1, 1, [220, 130, 150], 0, [60, 60, 130, 0], [60, 60, 130, 0]],
  [24, 104, 60, 118, [255, 170, 150], [255, 196, 180], [255, 214, 200], 0, 1, 1, [255, 160, 150], 0, [60, 60, 130, 0], [60, 60, 130, 0]]
];

// The paper on the table takes the colour of the light too: hour, then its colour.
const PAPER = [[0, [226, 214, 226]], [6, [238, 224, 224]], [7.2, [246, 236, 226]], [8.4, [251, 247, 241]], [12.5, [255, 253, 249]], [14.6, [253, 248, 238]], [16.4, [250, 234, 206]], [17.4, [240, 209, 186]], [18, [216, 184, 182]], [24, [216, 184, 182]]];

const between = (a, b, k) => (Array.isArray(a) ? a.map((value, i) => between(value, b[i], k)) : a + (b - a) * k);
const colour = ([r, g, b, strength]) => [r, g, b].map(Math.round).join(',') + (strength === undefined ? '' : ',' + strength.toFixed(3));

function mixedRow(table, hour) {
  let i = 0;
  while (i < table.length - 2 && table[i + 1][0] <= hour) i++;
  const [from, to] = [table[i], table[i + 1]];
  return between(from, to, Math.min(1, Math.max(0, (hour - from[0]) / (to[0] - from[0]))));
}

// Gives the values that the style files use. hour goes from 0 to 24, and 17.5 is half past five.
export function lightAt(hour) {
  const [, x, y, angle, glow, softGlow, beam, sun, shade, moon, dusk, duskStrength, top, bottom] = mixedRow(LIGHT, hour);
  return {
    '--sun-x': x.toFixed(1) + '%', '--sun-y': y.toFixed(1) + '%', '--sun-angle': angle.toFixed(1) + 'deg',
    '--sun-glow': colour(glow), '--sun-soft': colour(softGlow), '--sun-beam': colour(beam),
    '--sun': sun.toFixed(3), '--shade': shade.toFixed(3), '--moon': moon.toFixed(3),
    '--dusk-glow': colour(dusk), '--dusk': duskStrength.toFixed(3),
    '--page-day': `rgb(${colour(mixedRow(PAPER, hour)[1])})`,
    '--tint-top': colour(top), '--tint-bottom': colour(bottom)
  };
}

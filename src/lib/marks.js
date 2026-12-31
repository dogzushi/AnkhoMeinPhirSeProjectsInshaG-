// How a book looks: its colour and size, and the dust and cracks it gets with time.
const DAY = 24 * 60 * 60 * 1000;
const OLD = 45; // days until a book looks as old as it can

const COVERS = [ // [cover, text]
  ['#1F1F1F', '#EDEAE4'], ['#E9D0B8', '#1F1F1F'], ['#B08D57', '#1F1F1F'], ['#F4E6D8', '#1F1F1F'],
  ['#8A6342', '#FFFFFF'], ['#CFA585', '#1F1F1F'], ['#EDEAE4', '#1F1F1F'], ['#4A3A2E', '#F4E6D8']
];
const HEIGHTS = [92, 84, 88, 79, 90, 82, 86];              // % of the shelf
const WIDTHS = [11.6, 10.6, 12.3, 10.9, 11.9, 10.4, 11.2]; // % of the window

export const coverOf = (look) => COVERS[look % COVERS.length][0];
export const daysWaiting = (book) => Math.max(0, Math.floor((Date.now() - book.at) / DAY));

export function lookOf(book) {
  const { look, name } = book;
  const [cover, ink] = COVERS[look % COVERS.length];
  const pale = ink === '#1F1F1F';
  const age = Math.min(1, daysWaiting(book) / OLD); // 0 = new, 1 = old
  return {
    cover, ink,
    height: HEIGHTS[look % HEIGHTS.length] + '%',
    width: WIDTHS[look % WIDTHS.length] + 'vw',
    textSize: (name.length > 40 ? 20 : name.length > 20 ? 25 : 30) + 'px',
    dust: age < 0.1 ? 0 : age,
    dustInk: pale ? '#A3937F' : '#D9CDBC',
    crackLight: pale ? '#FFF6EA' : '#0E0B08',
    crackDark: pale ? '#6B5138' : '#B9A48C',
    cracks: cracks(look + 3, Math.round(Math.max(0, age - 0.2) * 9)),
    specks: specks(look + 3, age < 0.1 ? 0 : Math.round(age * 90))
  };
}

// Random numbers that come out the same every time for the same seed,
// so a book always keeps its own cracks.
function dice(seed) {
  let a = seed * 7919 + 13;
  const roll = () => { a = (a * 16807 + 11) % 2147483647; return a / 2147483647; };
  roll(); roll();
  return roll;
}

// Thin branching lines that start at the sides of the spine.
function cracks(seed, count) {
  const roll = dice(seed);
  let d = '';
  for (let i = 0; i < count; i++) {
    const side = roll() < 0.5 ? 1 : -1, steps = 3 + Math.floor(roll() * 4);
    let x = side > 0 ? 0 : 100, y = 24 + roll() * 352, fall = roll() < 0.5 ? 1 : -1;
    d += `M${x} ${y.toFixed(1)}`;
    for (let k = 0; k < steps; k++) {
      x += side * (2 + roll() * 5);
      y += fall * (4 + roll() * 13);
      if (roll() < 0.25) fall = -fall;
      d += `L${x.toFixed(1)} ${y.toFixed(1)}`;
      if (k > 0 && roll() < 0.28) { // a small side branch
        d += `l${(side * (2 + roll() * 5)).toFixed(1)} ${(-fall * (5 + roll() * 13)).toFixed(1)}M${x.toFixed(1)} ${y.toFixed(1)}`;
      }
    }
  }
  return d;
}

// Little dots of dust, most of them near the top.
function specks(seed, count) {
  const roll = dice(seed + 500);
  let d = '';
  for (let i = 0; i < count; i++) {
    const x = roll() * 100, y = roll() < 0.6 ? 400 * Math.pow(roll(), 2.4) : roll() * 400;
    d += `M${x.toFixed(1)} ${y.toFixed(1)}h.01`;
  }
  return d;
}

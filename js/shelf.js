// The shelf: putting books on it, sliding along it, and blurring what is out of focus.
import { lookOf } from './marks.js';

const IN_FOCUS = 6; // how many books are sharp at once
const $ = (id) => document.getElementById(id);
const rail = $('rail'), track = $('track'), range = $('range'), slider = $('slider');

let order = [];           // the books on the shelf, left to right
const spines = new Map(); // book id -> its button
let at = 0;               // where the shelf is now (0 = first six books in focus)
let goal = 0;             // where it is sliding to
let dragging = false;
let measureUntil = 0;     // keep measuring while books change width
let whenOpened = () => {};

const last = () => Math.max(0, order.length - IN_FOCUS);
const slideTo = (x) => { goal = Math.min(last(), Math.max(0, x)); };
const measureSoon = () => { measureUntil = performance.now() + 900; };

export function startShelf(onOpen) {
  whenOpened = onOpen;
  let rest;
  rail.addEventListener('wheel', (e) => {
    e.preventDefault();
    const move = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    slideTo(goal + move * (e.deltaMode === 1 ? 30 : 1) / 220);
    clearTimeout(rest);
    rest = setTimeout(() => slideTo(Math.round(goal)), 220); // settle on whole books
  }, { passive: false });

  range.addEventListener('input', () => { dragging = true; slideTo(Number(range.value)); });
  range.addEventListener('change', () => { dragging = false; slideTo(Math.round(goal)); });
  range.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -IN_FOCUS, PageUp: IN_FOCUS, Home: -1e6, End: 1e6 }[e.key];
    if (!step) return;
    e.preventDefault();
    slideTo(Math.round(goal) + step);
  });
  $('back').addEventListener('click', () => slideTo(Math.round(goal) - 1));
  $('ahead').addEventListener('click', () => slideTo(Math.round(goal) + 1));
  window.addEventListener('resize', measureSoon);
  measureSoon();
}

// Makes the shelf match the list. Only touches what changed, so nothing jumps.
export function showBooks(list, animate) {
  const ids = new Set(list.map((book) => book.id));
  for (const [id, spine] of spines) if (!ids.has(id)) dropSpine(id, spine);

  order = list.map((book) => book.id);
  let before = track.firstElementChild;
  for (const book of list) {
    let spine = spines.get(book.id);
    const isNew = !spine;
    if (isNew) {
      spine = makeSpine(book.id);
      spines.set(book.id, spine);
    }
    dress(spine, book);
    while (before && before !== spine && !ids.has(before.dataset.id)) before = before.nextElementSibling;
    if (before === spine) before = spine.nextElementSibling;
    else track.insertBefore(spine, before);
    if (isNew && animate) { // a new book is lowered into its place
      spine.classList.add('lifted');
      setTimeout(() => spine.classList.remove('lifted'), 450);
    }
  }
  range.max = last() || 1;
  slider.style.visibility = last() > 0 ? '' : 'hidden';
  slideTo(goal);
  measureSoon();
}

function makeSpine(id) {
  const spine = document.createElement('button');
  spine.type = 'button';
  spine.className = 'book';
  spine.dataset.id = id;
  spine.innerHTML = `
    <span class="band"></span>
    <span class="spine-name"></span>
    <svg class="marks" aria-hidden="true" viewBox="0 0 100 400" preserveAspectRatio="none" fill="none">
      <path class="crack-light" stroke-width="1.1" stroke-linejoin="round" vector-effect="non-scaling-stroke" transform="translate(0.9 1)" opacity="0.55"></path>
      <path class="crack-dark" stroke-width="1.2" stroke-linejoin="round" vector-effect="non-scaling-stroke" opacity="0.8"></path>
      <path class="specks" stroke-width="2.6" stroke-linecap="round" vector-effect="non-scaling-stroke" opacity="0.6"></path>
    </svg>
    <span class="dust"></span>
    <span class="band"></span>`;
  spine.addEventListener('focus', () => bringIntoFocus(id));
  spine.addEventListener('click', () => {
    const i = order.indexOf(id);
    if (i < 0) return;
    // A blurred book slides into focus first. A sharp one opens.
    if (i < at - 0.6 || i > at + IN_FOCUS - 0.4) bringIntoFocus(id);
    else whenOpened(id);
  });
  return spine;
}

function dress(spine, book) {
  const look = lookOf(book);
  const set = (selector, values) => Object.entries(values).forEach(([key, value]) => spine.querySelector(selector).setAttribute(key, value));
  spine.querySelector('.spine-name').textContent = book.name; // textContent: a name can never run as code
  spine.querySelector('.spine-name').style.fontSize = look.textSize;
  spine.style.width = look.width;
  spine.style.height = look.height;
  spine.style.background = look.cover;
  spine.style.color = look.ink;
  set('.crack-light', { d: look.cracks, stroke: look.crackLight });
  set('.crack-dark', { d: look.cracks, stroke: look.crackDark });
  set('.specks', { d: look.specks, stroke: look.dustInk });
  const dust = spine.querySelector('.dust');
  dust.style.opacity = look.dust;
  dust.style.background = `linear-gradient(180deg, ${look.dustInk} 0%, transparent 13%), linear-gradient(180deg, rgba(196,184,168,.42) 0%, rgba(196,184,168,.15) 45%, rgba(196,184,168,.28) 100%)`;
}

// A started book rises off the shelf first. Then the others close the gap.
function dropSpine(id, spine) {
  spines.delete(id);
  spine.disabled = true;
  const rising = spine.classList.contains('taken') ? 950 : 0;
  setTimeout(() => { spine.classList.add('leaving'); measureSoon(); }, rising);
  setTimeout(() => { spine.remove(); measureSoon(); }, rising + 600);
}

function bringIntoFocus(id) {
  const i = order.indexOf(id);
  if (i < 0) return;
  if (i < goal) slideTo(i);
  else if (i > goal + IN_FOCUS - 1) slideTo(i - IN_FOCUS + 1);
}

export const slideToEnd = () => slideTo(last());
export const lift = (id) => spines.get(id)?.classList.add('lifted');
export const lower = (id) => spines.get(id)?.classList.remove('lifted');
export const take = (id) => spines.get(id)?.classList.add('taken');
export const focusBook = (id) => spines.get(id)?.focus({ preventScroll: true });

// Runs on every frame.
let drawnAt = -1;
export function moveShelf(now, seconds, calm) {
  const gap = goal - at;
  at = calm || Math.abs(gap) < 0.0005 ? goal : at + gap * (1 - Math.exp(-seconds * 5));
  if (at === drawnAt && now > measureUntil) return; // nothing moved
  drawnAt = at;

  const list = order.map((id) => spines.get(id));
  if (!list.length) return;

  // Keep the middle of the six sharp books in the middle of the screen.
  const middle = (first) => {
    const a = list[first], b = list[Math.min(list.length, first + IN_FOCUS) - 1];
    return (a.offsetLeft + b.offsetLeft + b.offsetWidth) / 2;
  };
  const place = Math.min(at, last()), left = Math.floor(place), part = place - left;
  const centre = middle(left) * (1 - part) + middle(Math.min(last(), left + 1)) * part;
  track.style.transform = `translate3d(${(rail.clientWidth / 2 - centre).toFixed(2)}px, 0, 0)`;

  list.forEach((spine, i) => {
    // 0 for the six in focus, then growing with every step away
    const away = Math.max(0, place - i, i - (place + IN_FOCUS - 1));
    spine.style.filter = away < 0.01 ? '' : `blur(${Math.min(12, 4.6 * Math.pow(away, 1.15)).toFixed(2)}px)`;
    spine.style.opacity = (1 - 0.3 * Math.min(1, away / 2)).toFixed(3);
  });
  if (!dragging) range.value = place;
}

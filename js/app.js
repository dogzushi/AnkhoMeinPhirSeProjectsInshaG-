// Puts everything together: the buttons, the open book, the messages and the login.
import * as store from './store.js';
import { exampleBooks } from './example-books.js';
import { coverOf, daysWaiting } from './marks.js';
import { startShelf, showBooks, moveShelf, slideToEnd, lift, lower, take, focusBook } from './shelf.js';
import { night, setNight, moveScene } from './scene.js';
import { setSoundNight, pageSound, shelfSound } from './sounds.js';

const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const wait = (ms) => new Promise((done) => setTimeout(done, calm.matches ? 0 : ms));

let books = [];        // every book, oldest first
let loaded = false;    // have the books arrived yet?
let loadProblem = '';  // why they did not arrive
let isAli = false;
let openId = null;     // the open book, or null
let busy = false;      // true while a book is opening or closing
let hush = null;       // what the blurred message is about: 'hello', 'start' or null
let startingId = null; // the book Ali is starting

const find = (id) => books.find((book) => book.id === id);

/* ---------- Showing the books ---------- */

function draw() {
  if (!loaded && !loadProblem) return; // still waiting, so keep the blank books
  $('empty').hidden = books.length > 0;
  $('empty').textContent = !loaded ? loadProblem : isAli ? 'The shelf is empty. Add your first book.' : 'The shelf is empty for now.';
  drawList();
  if (openId && $('veil').dataset.mode === 'read' && find(openId)) fillPages(find(openId));
}

function onBooks(list) {
  if (loaded && list.length > books.length) shelfSound(1600); // when the new book lands
  books = list;
  showBooks(books, loaded); // the first time they are simply there, later ones are lowered in
  loaded = true;
  document.documentElement.classList.remove('loading', 'no-books'); // the blank books fade into the real ones
  draw();
}

const longDate = (book) => new Date(book.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const clockTime = (book) => new Date(book.at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
function waitingFor(book) {
  const days = daysWaiting(book);
  return days < 1 ? 'less than a day' : days === 1 ? '1 day' : days + ' days';
}

function drawList() {
  $('rows').replaceChildren(...books.map((book) => {
    const row = document.createElement('tr');
    const cell = (kind, ...lines) => {
      const box = row.appendChild(document.createElement(kind));
      if (lines.length === 1) box.textContent = lines[0];
      else lines.forEach((line) => { box.appendChild(document.createElement('div')).textContent = line; });
      return box;
    };
    const waiting = waitingFor(book);
    cell('th', book.name).scope = 'row';
    cell('td', waiting[0].toUpperCase() + waiting.slice(1));
    cell('td', longDate(book), clockTime(book));
    cell('td', book.notYet || 'Not written yet');
    cell('td', book.why || 'Not written yet');
    return row;
  }));
}

/* ---------- Two pages: the shelf and the list ---------- */
// The list lives at #list, so the browser's back button works too.

function showPage() {
  const onList = location.hash === '#list';
  for (const part of ['shelf', 'slider', 'flower']) $(part).classList.toggle('gone', onList);
  $('list').classList.toggle('gone', !onList);
  $('add-wrap').hidden = onList;
  $('page-text').textContent = onList ? 'Bookshelf' : 'List';
  $('page-icon').setAttribute('d', onList ? 'M5 4v16M9.5 4v16M13.5 5l5 15M3 20.5h18' : 'M4 6h.01M4 12h.01M4 18h.01M9 6h11M9 12h11M9 18h11');
}
window.addEventListener('hashchange', showPage);
$('page-button').addEventListener('click', () => { location.hash = location.hash === '#list' ? '' : 'list'; });

/* ---------- Boxes that cover the room ---------- */

// While a box is open, the Tab key and clicks cannot reach what is behind it.
function lockRoom() {
  const covered = ['veil', 'hush', 'login'].some((id) => !$(id).hidden);
  for (const id of ['bar', 'shelf', 'slider', 'sound', 'list']) $(id).inert = covered;
  $('veil').inert = !$('hush').hidden || !$('login').hidden;
}
function show(id) {
  $(id).classList.remove('bye');
  $(id).hidden = false;
  lockRoom();
}
async function hide(id, ms) {
  $(id).classList.add('bye');
  await wait(ms);
  $(id).hidden = true;
  $(id).classList.remove('bye');
  lockRoom();
}

let noticeTimer;
function notice(text) {
  $('notice').textContent = text;
  $('notice').hidden = false;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { $('notice').hidden = true; }, 7000);
}

/* ---------- Opening, reading and closing a book ---------- */

function fillPages(book) {
  const waiting = waitingFor(book);
  $('read-name').textContent = book.name;
  $('read-waiting').textContent = 'Waiting ' + waiting;
  $('read-added').textContent = `Added ${longDate(book)}\nat ${clockTime(book)}`;
  $('read-not-yet').textContent = book.notYet || 'Not written yet';
  $('read-why').textContent = book.why || 'Not written yet';
}

async function openBook(id) {
  if (busy || !$('veil').hidden) return;
  busy = true;
  lift(id);
  await wait(300);
  busy = false;
  const book = find(id);
  if (!book) return;
  openId = id;
  fillPages(book);
  $('veil').dataset.mode = 'read';
  $('veil').setAttribute('aria-label', book.name);
  $('spread').style.background = coverOf(book.look);
  show('veil');
  pageSound();
  $('put-back').focus();
}

// The pages sink away while the same book is lowered into its place.
async function closeBook({ keepLifted = false } = {}) {
  if (busy) return;
  busy = true;
  const id = openId;
  if (id && !keepLifted) {
    wait(260).then(() => lower(id));
    shelfSound(calm.matches ? 0 : 1400); // when it reaches the wood
  }
  await hide('veil', 660);
  openId = null;
  busy = false;
  if (id && !keepLifted) focusBook(id);
}
$('put-back').addEventListener('click', () => closeBook());
$('cancel').addEventListener('click', () => closeBook());

/* ---------- Writing: a new book, or editing one ---------- */

const words = () => ({ name: $('name').value.trim(), notYet: $('not-yet').value.trim(), why: $('why').value.trim() });
let wordsBefore = '';
const nextLook = () => books.reduce((most, book) => Math.max(most, book.look), -1) + 1;

function write(book) {
  $('name').value = book ? book.name : '';
  $('not-yet').value = book ? book.notYet : '';
  $('why').value = book ? book.why : '';
  wordsBefore = JSON.stringify(words());
  $('stamp').textContent = book ? `Added ${longDate(book)} at ${clockTime(book)}` : 'The date and time are stamped when you put it on the shelf.';
  $('save').textContent = book ? 'Save changes' : 'Put it on the shelf';
  $('veil').dataset.mode = 'write';
}

$('add').addEventListener('click', () => {
  if (!isAli || busy || !$('veil').hidden) return;
  openId = null;
  write(null);
  $('veil').setAttribute('aria-label', 'New book');
  $('spread').style.background = coverOf(nextLook());
  show('veil');
  pageSound();
  $('name').focus();
});

$('edit').addEventListener('click', () => {
  const book = find(openId);
  if (!isAli || busy || !book) return;
  write(book);
  $('name').focus();
});

$('save').addEventListener('click', () => {
  if (busy) return;
  const written = words();
  if (!written.name) { $('name').focus(); return; }

  if (openId) {
    const book = find(openId);
    if (book) {
      store.changeBook(openId, written).catch(saveFailed);
      fillPages({ ...book, ...written });
    }
    $('veil').dataset.mode = 'read';
    $('put-back').focus();
    return;
  }
  closeBook().then(async () => {
    store.addBook(written, nextLook()).catch(saveFailed);
    await wait(50);
    slideToEnd();
  });
});

function saveFailed(error) {
  console.error(error);
  notice(error.code === 'permission-denied'
    ? "Firebase didn't allow that. Check the UID in firestore.rules."
    : "That didn't save. Check your internet and try again.");
}

$('veil').addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  const writing = $('veil').dataset.mode === 'write';
  if (writing && JSON.stringify(words()) !== wordsBefore) return; // never throw away what was typed
  closeBook();
});

/* ---------- Start right now ---------- */

$('start').addEventListener('click', async () => {
  if (!isAli || busy || !openId) return;
  startingId = openId;
  sayHush('start', "Really? You're starting it?", "That's amazing!", 'Thanks');
  await closeBook({ keepLifted: true });
  $('hush-yes').focus();
});

/* ---------- The blurred messages ---------- */

function sayHush(kind, title, line, yes) {
  hush = kind;
  $('hush-title').textContent = title;
  $('hush-line').textContent = line;
  $('hush-yes').textContent = yes;
  $('hush-maybe').hidden = kind !== 'hello';
  show('hush');
}

function sayHello() {
  if (Clock.wasGreeted(night)) return;
  const part = night ? 'tonight' : new Date().getHours() < 12 ? 'this morning' : 'this afternoon';
  sayHush('hello', `Looking at the books ${part}?`,
    night ? 'Maybe tomorrow you can start one of the ones in the back.' : 'Maybe one of these days you can start the ones in the back.',
    'Yeah, planning');
  greetedNight = night;
  $('hush-yes').focus({ focusVisible: false });
}
let greetedNight = night;

async function endHush(changedMind) {
  const kind = hush;
  if (!kind) return;
  hush = null;
  if (kind === 'hello') Clock.rememberGreeting(greetedNight);
  if (kind === 'start') {
    const id = startingId;
    startingId = null;
    if (changedMind) lower(id);
    else wait(450).then(() => {
      take(id);
      store.takeBookAway(id).catch(saveFailed);
    });
  }
  await hide('hush', 780);
}
$('hush-yes').addEventListener('click', () => endHush(false));
$('hush-maybe').addEventListener('click', () => endHush(false));
$('hush').addEventListener('keydown', (e) => { if (e.key === 'Escape') endHush(true); });

/* ---------- Ali's login ---------- */

function onAli(value) {
  isAli = value;
  document.documentElement.classList.toggle('ali', isAli);
  $('ali').textContent = isAli ? 'Log out' : 'Ali?';
  $('add').setAttribute('aria-disabled', String(!isAli));
  if (isAli) $('add').removeAttribute('aria-describedby');
  else $('add').setAttribute('aria-describedby', 'only-ali');
  draw();
}

$('ali').addEventListener('click', () => {
  if (isAli) { store.logOut().catch(() => notice("Couldn't log out. Try again.")); return; }
  $('login-note').textContent = '';
  show('login');
  $('email').focus();
});

async function closeLogin() {
  $('password').value = '';
  await hide('login', 780);
}

let checking = false;
$('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (checking) return;
  const email = $('email').value.trim(), password = $('password').value;
  if (!email || !password) {
    $('login-note').textContent = 'Fill in both boxes first.';
    (email ? $('password') : $('email')).focus();
    return;
  }
  checking = true;
  $('login-note').textContent = 'Checking...';
  const problem = await store.logIn(email, password);
  checking = false;
  $('login-note').textContent = problem;
  if (problem) $('password').select();
  else closeLogin();
});
$('not-me').addEventListener('click', closeLogin);
$('login').addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLogin(); });

/* ---------- Morning and night ---------- */

$('mode').addEventListener('click', () => setNight(!night));

// If the page stays open past 6 am or 6 pm, the room changes by itself.
let clockSaid = Clock.isNight();
setInterval(() => {
  if (Clock.isNight() === clockSaid) return;
  clockSaid = !clockSaid;
  setNight(clockSaid);
}, 30 * 1000);

/* ---------- Start ---------- */

startShelf(openBook);
showPage();
sayHello();

if (store.isSetUp) {
  store.connect({
    onBooks, onAli,
    onError(error) {
      console.error(error);
      loadProblem = error.code === 'permission-denied'
        ? "Firebase didn't let the books load. Check that firestore.rules is published."
        : "The books didn't load. Check your internet and refresh.";
      if (!loaded) document.documentElement.classList.replace('loading', 'no-books');
      draw();
    }
  });
} else {
  onBooks(exampleBooks);
}

let before = performance.now();
function frame(now) {
  const seconds = Math.min(0.05, Math.max(0, (now - before) / 1000));
  before = now;
  moveShelf(now, seconds, calm.matches);
  moveScene(now, seconds, calm.matches);
  setSoundNight(night);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

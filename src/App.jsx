// Puts the room together: which place is showing, which book is open, and who is here.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import TopBar from './parts/TopBar.jsx';
import Shelf from './parts/Shelf.jsx';
import Scenery from './parts/Scenery.jsx';
import SoundButton from './parts/SoundButton.jsx';
import ProjectList from './parts/ProjectList.jsx';
import OpenBook from './parts/OpenBook.jsx';
import Hush from './parts/Hush.jsx';
import Login from './parts/Login.jsx';
import Table from './parts/table/Table.jsx';
import * as store from './lib/store.js';
import { exampleBooks } from './lib/example-books.js';
import { Clock } from './lib/clock.js';
import { lightAt } from './lib/light.js';
import { coverOf } from './lib/marks.js';
import { isCalm, wait } from './lib/motion.js';
import { pageSound, setSoundNight, shelfSound } from './lib/sounds.js';

const html = document.documentElement;
const TABLE_HOLDS = 3; // how many books can be started at once

function greeting(night) {
  if (Clock.wasGreeted(night)) return null;
  const part = night ? 'tonight' : Clock.hour() < 12 ? 'this morning' : 'this afternoon';
  return {
    kind: 'hello', night, title: `Looking at the books ${part}?`, yes: 'Yeah, planning',
    line: night ? 'Maybe tomorrow you can start one of the ones in the back.' : 'Maybe one of these days you can start the ones in the back.'
  };
}

export default function App() {
  const { books: allBooks, reasons, entries, loaded, problem } = useBooks();
  const books = useMemo(() => allBooks.filter((book) => book.shelf === 'waiting'), [allBooks]); // the ones on this shelf
  const isAli = useAli();
  const started = useMemo(() => allBooks.filter((book) => book.shelf === 'started'), [allBooks]);   // the ones on the table
  const place = usePlace(); // 'shelf', 'list' or 'table'
  const atTable = place === 'table', wall = useRef('shelf');
  if (!atTable) wall.current = place; // the wall keeps its page while the table is in front of it
  const onList = wall.current === 'list';
  const { night, bird, hour } = useDay();
  const [open, setOpen] = useState(null);       // { id, bye }: the open book (id is null for a new one), or null
  const [hush, setHush] = useState(() => greeting(Clock.isNight())); // the blurred message, or null
  const [login, setLogin] = useState(null);     // { bye }, or null
  const [liftedId, setLifted] = useState(null); // the book that is pulled up a little
  const [takenId, setTaken] = useState(null);   // the book that is rising off the shelf
  const [notice, setNotice] = useState('');
  const shelf = useRef(null), busy = useRef(false); // busy: a book is opening or closing
  const putBack = useRef(null);                 // the book that was just put back

  const find = (id) => books.find((book) => book.id === id);
  const nextLook = allBooks.reduce((most, book) => Math.max(most, book.look), -1) + 1;
  const [newLook, setNewLook] = useState(0);
  const covered = Boolean(open || hush || login); // while a box is open, nothing behind it can be reached

  // The list shows every reason, so it asks for all of them.
  useEffect(() => { if (onList) books.forEach((book) => ask('reasons', book.id)); }, [onList, books]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 7000);
    return () => clearTimeout(timer);
  }, [notice]);

  // Once nothing covers the shelf, the keyboard goes back to the book that was just read.
  useEffect(() => {
    if (covered || !putBack.current) return;
    shelf.current?.focusBook(putBack.current);
    putBack.current = null;
  }, [covered]);

  // The open book can go away, for example when Ali logs out in another tab.
  const lost = Boolean(loaded && open?.id && !find(open.id));
  useEffect(() => { if (lost) { setOpen(null); setLifted(null); } }, [lost]);

  /* ---------- Opening and closing a book ---------- */

  async function openBook(id) {
    if (busy.current || open) return;
    busy.current = true;
    ask('reasons', id); // they arrive while the book is still rising
    setLifted(id);
    await wait(300);
    busy.current = false;
    setOpen({ id, bye: false });
    pageSound();
  }

  function newBook() {
    if (!isAli || busy.current || open) return;
    setNewLook(nextLook);
    setOpen({ id: null, bye: false });
    pageSound();
  }

  // The pages sink away while the same book is lowered into its place.
  async function closeBook({ keepLifted = false } = {}) {
    if (busy.current || !open) return false;
    busy.current = true;
    const { id } = open;
    if (id && !keepLifted) {
      wait(260).then(() => setLifted(null));
      shelfSound(isCalm() ? 0 : 1400); // when it reaches the wood
    }
    setOpen({ id, bye: true });
    await wait(660);
    if (!keepLifted) putBack.current = id;
    setOpen(null);
    busy.current = false;
    return true;
  }

  /* ---------- Saving ---------- */

  function saveFailed(error) {
    console.error(error);
    setNotice(error.code === 'permission-denied'
      ? "Firebase didn't allow that. Check that firestore.rules is published."
      : "That didn't save. Check your internet and try again.");
  }

  async function addBook(words) {
    if (!(await closeBook())) return;
    shelf.current?.slideToNext(); // follow the new book to the end of the shelf
    store.addBook(words, newLook).catch(saveFailed);
    shelfSound(1600); // when the new book lands
  }

  /* ---------- Start right now ---------- */

  function startBook() {
    if (!isAli || busy.current || !open?.id) return;
    const full = started.length >= TABLE_HOLDS;
    setHush(full
      ? { kind: 'full', id: open.id, title: 'Your table is full.', line: 'Put one back first.', yes: 'Alright' }
      : { kind: 'start', id: open.id, title: "Really? You're starting it?", line: "That's amazing!", yes: 'Thanks' });
    closeBook({ keepLifted: true });
  }

  async function endHush(changedMind) {
    if (!hush || hush.bye) return;
    setHush({ ...hush, bye: true });
    if (hush.kind === 'hello') Clock.rememberGreeting(hush.night);
    if (hush.kind === 'full') setLifted(null);
    if (hush.kind === 'start') {
      const { id } = hush;
      if (changedMind) setLifted(null);
      else wait(450).then(() => {
        setTaken(id);
        setLifted(null);
        store.startBook(id).catch((error) => { setTaken(null); saveFailed(error); });
      });
    }
    await wait(780);
    setHush(null);
  }

  /* ---------- The table ---------- */

  const go = (where) => { location.hash = where; };
  const askBook = (id) => { ask('reasons', id); ask('entries', id); };

  // Coming back up, the keyboard is on the arrow that leads down again.
  const down = useRef(null), wasAtTable = useRef(atTable);
  useEffect(() => {
    if (wasAtTable.current && place === 'shelf' && !covered) down.current.focus({ preventScroll: true, focusVisible: false });
    wasAtTable.current = atTable;
  }, [place]);

  /* ---------- Ali's login ---------- */

  function clickAli() {
    if (isAli) store.logOut().catch(() => setNotice("Couldn't log out. Try again."));
    else setLogin({ bye: false });
  }
  async function closeLogin() {
    setLogin({ bye: true });
    await wait(780);
    setLogin(null);
  }

  const waiting = !loaded && !problem; // still waiting, so keep the blank books
  const emptyText = waiting || books.length ? '' : !loaded ? problem : isAli ? 'The shelf is empty. Add your first book.' : 'The shelf is empty for now.';
  const tableText = waiting ? '' : !loaded ? problem : isAli ? 'Pick a book from the bottom shelf.' : 'Nothing on the table right now.';
  const openedBook = open?.id ? find(open.id) : null;

  return (
    <div id="room">
      <div id="wall" className={'scene' + (atTable ? ' away' : '')} inert={atTable}>
        <TopBar onList={onList} isAli={isAli} covered={covered}
          onPage={() => go(onList ? '' : 'list')} onAdd={newBook} onAli={clickAli} />
        <Shelf ref={shelf} books={books} loaded={loaded} emptyText={emptyText} liftedId={liftedId} takenId={takenId} bird={bird} gone={onList} covered={covered} onOpen={openBook} onDown={() => go('table')} downRef={down} />
        <Scenery night={night} gone={onList} here={!atTable} />
        <ProjectList books={books} reasons={reasons} waiting={waiting} gone={!onList} covered={covered} />
      </div>
      <Table books={started} reasons={reasons} entries={entries} emptyText={tableText} isAli={isAli} here={atTable} covered={covered} hour={hour} night={night} onAsk={askBook}
        onUp={() => go('')} onList={() => go('list')} onWrite={(id, day, text) => store.writeEntry(id, day, text).catch(saveFailed)} onNotNow={(id) => store.shelveBook(id).catch(saveFailed)} />
      <SoundButton covered={covered} />
      {open && (!open.id || openedBook) && (
        <OpenBook key={open.id ?? 'new'} book={openedBook} reasons={reasons[open.id]} cover={coverOf(openedBook ? openedBook.look : newLook)} isAli={isAli} bye={open.bye} covered={Boolean(hush || login)}
          onClose={() => closeBook()} onStart={startBook} onAdd={addBook} onChange={(words) => store.changeBook(open.id, words).catch(saveFailed)} />
      )}
      {hush && <Hush title={hush.title} line={hush.line} yes={hush.yes} hasMaybe={hush.kind === 'hello'} bye={hush.bye} ready={!open} quiet={hush.kind === 'hello'} onEnd={endHush} />}
      {login && <Login bye={login.bye} onClose={closeLogin} />}
      {notice && <p id="notice" role="status">{notice}</p>}
    </div>
  );
}

/* ---------- The books and the login, from Firebase ---------- */

// One connection for the whole page. The two hooks below read from it.
const live = { books: [], reasons: {}, entries: {}, loaded: false, problem: '', isAli: false };
const listeners = new Set();
const tell = () => listeners.forEach((listener) => listener({ ...live }));

function connect() {
  if (!store.isSetUp) {
    Object.assign(live, { books: exampleBooks, reasons: Object.fromEntries(exampleBooks.map((book) => [book.id, book])), entries: {}, loaded: true });
    tell();
    return () => {};
  }
  return store.connect({
    onBooks(list) {
      Object.assign(live, { books: list, loaded: true, problem: '' });
      tell();
    },
    onAli(isAli) {
      live.isAli = isAli;
      if (!isAli) { // hidden books and their words leave the moment he logs out
        live.books.filter((book) => book.hidden).forEach((book) => { forget('reasons', book.id); forget('entries', book.id); });
        live.books = live.books.filter((book) => !book.hidden);
      }
      tell();
    },
    onError(error) {
      console.error(error);
      live.problem = error.code === 'permission-denied'
        ? "Firebase didn't let the books load. Check that firestore.rules is published."
        : "The books didn't load. Check your internet and refresh.";
      tell();
    }
  });
}

// A book's reasons and entries are loaded the first time somebody wants to read them, and stay up to date after that.
// kind is 'reasons' or 'entries', and the answers land in live.reasons and live.entries.
const asked = new Map(); // kind and book id -> how to stop listening
function ask(kind, id) {
  const key = kind + id;
  if (asked.has(key) || !store.isSetUp) return;
  const keep = (answer) => { live[kind] = { ...live[kind], [id]: answer }; tell(); };
  if (live[kind][id]?.failed) keep(undefined); // trying again
  const watch = kind === 'reasons' ? store.watchReasons : store.watchEntries;
  asked.set(key, watch(id, keep, (error) => {
    if (error.code !== 'offline') { console.error(error); asked.delete(key); }
    keep({ failed: true });
  }));
}
function forget(kind, id) {
  asked.get(kind + id)?.();
  asked.delete(kind + id);
  live[kind] = { ...live[kind], [id]: undefined };
}

function useLive() {
  const [state, setState] = useState(() => ({ ...live }));
  useEffect(() => {
    listeners.add(setState);
    setState({ ...live });
    return () => { listeners.delete(setState); };
  }, []);
  return state;
}

function useBooks() {
  const { books, reasons, entries, loaded, problem } = useLive();
  useEffect(() => connect(), []);
  useEffect(() => { // the blank books fade into the real ones
    html.classList.toggle('loading', !loaded && !problem);
    html.classList.toggle('no-books', !loaded && Boolean(problem));
  }, [loaded, problem]);
  return { books, reasons, entries, loaded, problem };
}

function useAli() {
  const { isAli } = useLive();
  useEffect(() => { html.classList.toggle('ali', isAli); }, [isAli]);
  return isAli;
}

/* ---------- The three places: the shelf, the list and the table ---------- */
// They live at #list and #table, so the browser's back button works too.

function usePlace() {
  const read = () => ({ '#list': 'list', '#table': 'table' }[location.hash] || 'shelf');
  const [place, setPlace] = useState(read);
  useEffect(() => {
    const look = () => setPlace(read());
    window.addEventListener('hashchange', look);
    return () => window.removeEventListener('hashchange', look);
  }, []);
  return place;
}

/* ---------- The light of the day ---------- */
// The light moves a little all day long. At 6 am and 6 pm the room turns from night to day and back.

function useDay() {
  const [night, setNight] = useState(() => Clock.isNight());
  const [bird, setBird] = useState(night ? 'in' : ''); // 'in' = asleep in the nest, 'out' = flying away
  const was = useRef(night);
  const fiveMinutes = () => Math.floor(Clock.hour() * 12) / 12;
  const [hour, setHour] = useState(fiveMinutes); // for the tea and the table's shadows, which don't need more than that

  useLayoutEffect(() => {
    const look = () => {
      Object.entries(lightAt(Clock.hour())).forEach(([name, value]) => html.style.setProperty(name, value));
      setHour(fiveMinutes());
      const now = Clock.isNight();
      if (now === was.current) return;
      was.current = now;
      setNight(now);
      setBird(now ? 'in' : 'out');
    };
    look();
    const timer = setInterval(look, 20 * 1000);
    document.addEventListener('visibilitychange', look); // right away when you come back to the tab
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', look); };
  }, []);
  useEffect(() => { html.classList.toggle('night', night); setSoundNight(night); }, [night]);
  return { night, bird, hour };
}

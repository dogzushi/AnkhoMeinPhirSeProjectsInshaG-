// Puts the room together: which page is showing, which book is open, and who is here.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import TopBar from './parts/TopBar.jsx';
import Shelf from './parts/Shelf.jsx';
import Scenery from './parts/Scenery.jsx';
import SoundButton from './parts/SoundButton.jsx';
import ProjectList from './parts/ProjectList.jsx';
import OpenBook from './parts/OpenBook.jsx';
import Hush from './parts/Hush.jsx';
import Login from './parts/Login.jsx';
import * as store from './lib/store.js';
import { exampleBooks } from './lib/example-books.js';
import { Clock } from './lib/clock.js';
import { lightAt } from './lib/light.js';
import { coverOf } from './lib/marks.js';
import { isCalm, wait } from './lib/motion.js';
import { pageSound, setSoundNight, shelfSound } from './lib/sounds.js';

const html = document.documentElement;

function greeting(night) {
  if (Clock.wasGreeted(night)) return null;
  const part = night ? 'tonight' : Clock.hour() < 12 ? 'this morning' : 'this afternoon';
  return {
    kind: 'hello', night, title: `Looking at the books ${part}?`, yes: 'Yeah, planning',
    line: night ? 'Maybe tomorrow you can start one of the ones in the back.' : 'Maybe one of these days you can start the ones in the back.'
  };
}

export default function App() {
  const { books, loaded, problem } = useBooks();
  const isAli = useAli();
  const onList = useListPage();
  const { night, bird } = useDay();
  const [open, setOpen] = useState(null);       // { id, bye }: the open book (id is null for a new one), or null
  const [hush, setHush] = useState(() => greeting(Clock.isNight())); // the blurred message, or null
  const [login, setLogin] = useState(null);     // { bye }, or null
  const [liftedId, setLifted] = useState(null); // the book that is pulled up a little
  const [takenId, setTaken] = useState(null);   // the book that is rising off the shelf
  const [notice, setNotice] = useState('');
  const shelf = useRef(null), busy = useRef(false); // busy: a book is opening or closing
  const putBack = useRef(null);                 // the book that was just put back

  const find = (id) => books.find((book) => book.id === id);
  const nextLook = books.reduce((most, book) => Math.max(most, book.look), -1) + 1;
  const [newLook, setNewLook] = useState(0);
  const covered = Boolean(open || hush || login); // while a box is open, nothing behind it can be reached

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

  /* ---------- Opening and closing a book ---------- */

  async function openBook(id) {
    if (busy.current || open) return;
    busy.current = true;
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
      ? "Firebase didn't allow that. Check the UID in firestore.rules."
      : "That didn't save. Check your internet and try again.");
  }

  async function addBook(words) {
    if (!(await closeBook())) return;
    shelf.current?.slideToNext(); // follow the new book to the end of the shelf
    store.addBook(words, newLook).catch(saveFailed);
  }

  /* ---------- Start right now ---------- */

  function startBook() {
    if (!isAli || busy.current || !open?.id) return;
    setHush({ kind: 'start', id: open.id, title: "Really? You're starting it?", line: "That's amazing!", yes: 'Thanks' });
    closeBook({ keepLifted: true });
  }

  async function endHush(changedMind) {
    if (!hush || hush.bye) return;
    setHush({ ...hush, bye: true });
    if (hush.kind === 'hello') Clock.rememberGreeting(hush.night);
    if (hush.kind === 'start') {
      const { id } = hush;
      if (changedMind) setLifted(null);
      else wait(450).then(() => {
        setTaken(id);
        setLifted(null);
        store.takeBookAway(id).catch((error) => { setTaken(null); saveFailed(error); });
      });
    }
    await wait(780);
    setHush(null);
  }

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
  const openedBook = open?.id ? find(open.id) : null;

  return (
    <div id="room">
      <TopBar onList={onList} isAli={isAli} covered={covered}
        onPage={() => { location.hash = onList ? '' : 'list'; }} onAdd={newBook} onAli={clickAli} />
      <Shelf ref={shelf} books={books} loaded={loaded} emptyText={emptyText} liftedId={liftedId} takenId={takenId} bird={bird} gone={onList} covered={covered} onOpen={openBook} />
      <SoundButton covered={covered} />
      <Scenery night={night} gone={onList} />
      <ProjectList books={books} waiting={waiting} gone={!onList} covered={covered} />
      {open && (!open.id || openedBook) && (
        <OpenBook key={open.id ?? 'new'} book={openedBook} cover={coverOf(openedBook ? openedBook.look : newLook)} isAli={isAli} bye={open.bye} covered={Boolean(hush || login)}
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
const live = { books: [], loaded: false, problem: '', isAli: false };
const listeners = new Set();
const tell = () => listeners.forEach((listener) => listener({ ...live }));

function connect() {
  if (!store.isSetUp) { Object.assign(live, { books: exampleBooks, loaded: true }); tell(); return () => {}; }
  return store.connect({
    onBooks(list) {
      if (live.loaded && list.length > live.books.length) shelfSound(1600); // when the new book lands
      Object.assign(live, { books: list, loaded: true, problem: '' });
      tell();
    },
    onAli(isAli) { live.isAli = isAli; tell(); },
    onError(error) {
      console.error(error);
      live.problem = error.code === 'permission-denied'
        ? "Firebase didn't let the books load. Check that firestore.rules is published."
        : "The books didn't load. Check your internet and refresh.";
      tell();
    }
  });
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
  const { books, loaded, problem } = useLive();
  useEffect(() => connect(), []);
  useEffect(() => { // the blank books fade into the real ones
    html.classList.toggle('loading', !loaded && !problem);
    html.classList.toggle('no-books', !loaded && Boolean(problem));
  }, [loaded, problem]);
  return { books, loaded, problem };
}

function useAli() {
  const { isAli } = useLive();
  useEffect(() => { html.classList.toggle('ali', isAli); }, [isAli]);
  return isAli;
}

/* ---------- Two pages: the shelf and the list ---------- */
// The list lives at #list, so the browser's back button works too.

function useListPage() {
  const [onList, setOnList] = useState(location.hash === '#list');
  useEffect(() => {
    const look = () => setOnList(location.hash === '#list');
    window.addEventListener('hashchange', look);
    return () => window.removeEventListener('hashchange', look);
  }, []);
  return onList;
}

/* ---------- The light of the day ---------- */
// The light moves a little all day long. At 6 am and 6 pm the room turns from night to day and back.

function useDay() {
  const [night, setNight] = useState(() => Clock.isNight());
  const [bird, setBird] = useState(night ? 'in' : ''); // 'in' = asleep in the nest, 'out' = flying away
  const was = useRef(night);

  useLayoutEffect(() => {
    const look = () => {
      Object.entries(lightAt(Clock.hour())).forEach(([name, value]) => html.style.setProperty(name, value));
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
  return { night, bird };
}

// The shelf: the books on it, sliding along it, and blurring what is out of focus.
import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import Book from './Book.jsx';
import Nest from './Nest.jsx';
import { DownIcon, LeftIcon, RightIcon } from './Icons.jsx';
import { useFrame } from '../lib/motion.js';

const IN_FOCUS = 6; // how many books are sharp at once

export default function Shelf({ ref, books, loaded, emptyText, liftedId, takenId, bird, gone, covered, onOpen, onDown, downRef }) {
  const { shown, fresh } = useShown(books, loaded, takenId);
  const rail = useRef(null), track = useRef(null), range = useRef(null);
  const spines = useRef(new Map());   // book id -> its button
  // Where the shelf is now, where it is sliding to, and how long to keep measuring.
  const slide = useRef({ at: 0, goal: 0, dragging: false, measureUntil: 0, drawnAt: -1, order: [], follow: false }).current;
  const last = () => Math.max(0, slide.order.length - IN_FOCUS);
  const slideTo = useCallback((x) => { slide.goal = Math.min(Math.max(0, slide.order.length - IN_FOCUS), Math.max(0, x)); }, [slide]);
  const canSlide = books.length > IN_FOCUS;

  // The list changed: keep the slide inside the shelf, and measure while the books change width.
  useLayoutEffect(() => {
    const grew = books.length > slide.order.length;
    slide.order = books.map((book) => book.id);
    slideTo(slide.follow && grew ? Infinity : slide.goal);
    if (grew) slide.follow = false;
    slide.measureUntil = performance.now() + 900;
  }, [books, shown, slide, slideTo]);

  function bringIntoFocus(id) {
    const i = slide.order.indexOf(id);
    if (i < 0) return;
    if (i < slide.goal) slideTo(i);
    else if (i > slide.goal + IN_FOCUS - 1) slideTo(i - IN_FOCUS + 1);
  }
  function clickBook(id) {
    const i = slide.order.indexOf(id);
    if (i < 0) return;
    // A blurred book slides into focus first. A sharp one opens.
    if (i < slide.at - 0.6 || i > slide.at + IN_FOCUS - 0.4) bringIntoFocus(id);
    else openRef.current(id);
  }
  const openRef = useRef(onOpen);
  useEffect(() => { openRef.current = onOpen; });

  // What App.jsx may ask the shelf to do.
  useImperativeHandle(ref, () => ({
    slideToNext: () => { slide.follow = true; }, // slide to the end when the next book arrives
    focusBook: (id) => spines.current.get(id)?.focus({ preventScroll: true })
  }), [slide]);

  useEffect(() => {
    let rest;
    const onWheel = (e) => {
      e.preventDefault();
      const move = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      slideTo(slide.goal + move * (e.deltaMode === 1 ? 30 : 1) / 220);
      clearTimeout(rest);
      rest = setTimeout(() => slideTo(Math.round(slide.goal)), 220); // settle on whole books
    };
    const onLetGo = () => { slide.dragging = false; slideTo(Math.round(slide.goal)); };
    const onResize = () => { slide.measureUntil = performance.now() + 900; };
    const railBox = rail.current, slider = range.current;
    railBox.addEventListener('wheel', onWheel, { passive: false });
    slider.addEventListener('change', onLetGo); // the browser's own "change": when the slider is let go
    window.addEventListener('resize', onResize);
    return () => {
      clearTimeout(rest);
      railBox.removeEventListener('wheel', onWheel);
      slider.removeEventListener('change', onLetGo);
      window.removeEventListener('resize', onResize);
    };
  }, [slide, slideTo]);

  function onSlideKey(e) {
    const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -IN_FOCUS, PageUp: IN_FOCUS, Home: -1e6, End: 1e6 }[e.key];
    if (!step) return;
    e.preventDefault();
    slideTo(Math.round(slide.goal) + step);
  }

  useFrame((now, seconds, calm) => {
    const gap = slide.goal - slide.at;
    slide.at = calm || Math.abs(gap) < 0.0005 ? slide.goal : slide.at + gap * (1 - Math.exp(-seconds * 5));
    if (slide.at === slide.drawnAt && now > slide.measureUntil) return; // nothing moved
    const list = slide.order.map((id) => spines.current.get(id));
    if (!list.length || list.includes(undefined)) return;
    slide.drawnAt = slide.at;

    // Keep the middle of the six sharp books in the middle of the screen.
    const middle = (first) => {
      const a = list[first], b = list[Math.min(list.length, first + IN_FOCUS) - 1];
      return (a.offsetLeft + b.offsetLeft + b.offsetWidth) / 2;
    };
    const place = Math.min(slide.at, last()), left = Math.floor(place), part = place - left;
    const centre = middle(left) * (1 - part) + middle(Math.min(last(), left + 1)) * part;
    track.current.style.transform = `translate3d(${(rail.current.clientWidth / 2 - centre).toFixed(2)}px, 0, 0)`;

    list.forEach((spine, i) => {
      // 0 for the six in focus, then growing with every step away
      const away = Math.max(0, place - i, i - (place + IN_FOCUS - 1));
      spine.style.filter = away < 0.01 ? '' : `blur(${Math.min(12, 4.6 * Math.pow(away, 1.15)).toFixed(2)}px)`;
      spine.style.opacity = (1 - 0.3 * Math.min(1, away / 2)).toFixed(3);
    });
    if (!slide.dragging) range.current.value = place;
  });

  const page = 'page to-left' + (gone ? ' gone' : '');
  return (
    <>
      <section id="shelf" className={page} aria-label="Bookshelf" inert={covered}>
        <div className="lip" />
        <div id="rail" ref={rail}>
          {/* Blank books that stand here until the real ones arrive */}
          <div id="blanks" aria-hidden="true">
            {Array.from({ length: 8 }, (_, i) => <div className="blank" key={i}><i /></div>)}
          </div>
          <div id="track" ref={track}>
            {shown.map(({ book, leaving }) => (
              <Book key={book.id} book={book} leaving={leaving} lifted={liftedId === book.id || fresh.has(book.id)} taken={takenId === book.id}
                spineRef={(el) => { if (el) spines.current.set(book.id, el); else spines.current.delete(book.id); }}
                onFocus={() => bringIntoFocus(book.id)} onOpen={() => clickBook(book.id)} />
            ))}
          </div>
          {emptyText && <p id="empty">{emptyText}</p>}
        </div>
        <div className="board" />
        <Nest bird={bird} />
      </section>

      <div id="slider" className={page} inert={covered} style={{ visibility: canSlide ? undefined : 'hidden' }}>
        <button type="button" id="back" className="arrow" aria-label="Slide back" onClick={() => slideTo(Math.round(slide.goal) - 1)}><LeftIcon /></button>
        <input id="range" ref={range} type="range" aria-label="Slide along the shelf" min="0" max={Math.max(0, books.length - IN_FOCUS) || 1} step="0.01" defaultValue="0"
          onInput={(e) => { slide.dragging = true; slideTo(Number(e.currentTarget.value)); }} onKeyDown={onSlideKey} />
        <button type="button" id="ahead" className="arrow" aria-label="Slide ahead" onClick={() => slideTo(Math.round(slide.goal) + 1)}><RightIcon /></button>
      </div>
      <button type="button" id="down" ref={downRef} className={'arrow ' + page} inert={covered} aria-label="Down to the table" title="Down to the table" onClick={onDown}><DownIcon /></button>
    </>
  );
}

// The books that stand on the shelf right now. That is the list, plus:
// - a book that is leaving stays a moment, so the others can close the gap slowly
// - a new book starts lifted, so it can be lowered into its place
function useShown(books, loaded, takenId) {
  const [shown, setShown] = useState([]);
  const [fresh, setFresh] = useState(() => new Set());
  const before = useRef(null); // the books of last time, or null the first time
  const taken = useRef(takenId);
  const timers = useRef(new Set());
  useEffect(() => { if (takenId) taken.current = takenId; }, [takenId]);
  useEffect(() => { const all = timers.current; return () => { all.forEach(clearTimeout); all.clear(); }; }, []);

  useLayoutEffect(() => {
    if (!loaded) return;
    const later = (ms, job) => { const id = setTimeout(() => { timers.current.delete(id); job(); }, ms); timers.current.add(id); };
    const ids = new Set(books.map((book) => book.id));
    const gone = (before.current || []).filter((book) => !ids.has(book.id));
    const added = before.current ? books.filter((book) => !before.current.some((old) => old.id === book.id)) : [];
    before.current = books;

    setShown((old) => {
      const next = books.map((book) => ({ book, leaving: false }));
      // Books that are on their way out keep their place, next to the same neighbour.
      old.forEach((item, i) => {
        if (ids.has(item.book.id)) return;
        const left = old.slice(0, i).reverse().find((x) => next.some((n) => n.book.id === x.book.id));
        next.splice(left ? next.findIndex((n) => n.book.id === left.book.id) + 1 : 0, 0, item);
      });
      return next;
    });
    for (const { id } of gone) {
      const rising = taken.current === id ? 950 : 0; // a started book rises first, then the others close the gap
      const stillGone = () => !before.current.some((book) => book.id === id);
      later(rising, () => { if (stillGone()) setShown((old) => old.map((x) => (x.book.id === id ? { ...x, leaving: true } : x))); });
      later(rising + 600, () => { if (stillGone()) setShown((old) => old.filter((x) => x.book.id !== id)); });
    }
    if (added.length) {
      setFresh((old) => new Set([...old, ...added.map((book) => book.id)]));
      later(450, () => setFresh((old) => new Set([...old].filter((id) => !added.some((book) => book.id === id)))));
    }
  }, [books, loaded]);

  return { shown, fresh };
}

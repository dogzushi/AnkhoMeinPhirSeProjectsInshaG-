// The table, below the shelf: the books that have been started.
import { useEffect, useRef, useState } from 'react';
import Scraps from './Scraps.jsx';
import Tea from './Tea.jsx';
import Lamp from './Lamp.jsx';
import Pen from './Pen.jsx';
import Pile from './Pile.jsx';
import TableAir from './TableAir.jsx';
import TableBook from './TableBook.jsx';
import { ListIcon, UpIcon } from '../Icons.jsx';
import { Clock } from '../../lib/clock.js';
import { wait } from '../../lib/motion.js';
import { pageSound } from '../../lib/sounds.js';

// books: the started ones. here: the table is on the screen. emptyText: what the note says when there is no book.
export default function Table({ books, reasons, entries, emptyText, isAli, here, covered, hour, night, onAsk, onUp, onList, onWrite, onNotNow }) {
  const [openId, setOpenId] = useState(null);   // the book that was picked from the pile
  const [picks, setPicks] = useState(0);        // how often one was picked, so the cover opens again each time
  const [draft, setDraft] = useState(null);     // { id, day, text } while Ali writes
  const [leavingId, setLeaving] = useState(null);
  const [said, setSaid] = useState('');         // read aloud by screen readers
  const [lampOn, setLamp] = useState(night);
  const corner = useRef(null), up = useRef(null);

  useEffect(() => { setLamp(night); }, [night]); // on at 6 pm, off at 6 am

  // The newest started book is open, unless another one was picked.
  const newest = [...books].sort((a, b) => b.startedAt - a.startedAt);
  const book = newest.find((one) => one.id === openId) || newest[0];
  const pile = newest.filter((one) => one !== book);
  const today = Clock.dayKey();
  const pages = book && entries[book.id];
  const writing = isAli && draft && book && draft.id === book.id ? draft : null;

  useEffect(() => { if (here && book) onAsk(book.id); }, [here, book?.id]);
  useEffect(() => { if (here) up.current.focus({ preventScroll: true, focusVisible: false }); }, [here]);

  function pick(next) {
    if (writing || leavingId) return;
    setOpenId(next.id);
    setPicks(picks + 1);
    setSaid(next.name + ' is open.');
    pageSound();
  }
  function write() {
    if (!isAli || leavingId || !pages || pages.failed) return; // not before the pages are here, or it could write over today's
    setDraft({ id: book.id, day: today, text: pages[today] || '' });
    pageSound();
  }
  function save(text) {
    onWrite(book.id, draft.day, text);
    setDraft(null);
  }
  async function notNow() {
    if (writing || leavingId) return;
    setLeaving(book.id);
    setSaid(book.name + ' goes back to the bottom shelf.');
    await wait(850);
    onNotNow(book.id);
    setOpenId(null);
    setPicks((old) => old + 1);
    setLeaving(null);
  }

  return (
    <section id="table" className={'scene' + (here ? '' : ' away') + (lampOn ? ' lamp-on' : '')} aria-label="The table" inert={covered || !here}>
      <div className="wood" aria-hidden="true" />
      <Scraps />
      <Tea hour={hour} />
      <div className="table-light" aria-hidden="true">
        <div className="light sun shade" />
        <div className="light sun glow"><div className="beam" /></div>
        <div className="light moon shade" />
        <div className="light warm" />
        <div className="light moon glow"><div className="beam" /></div>
        <div className="light dusk" />
        <div className="light tint" />
      </div>
      <div className="table-haze" aria-hidden="true">
        <div className="light sun"><div className="haze" /></div>
        <div className="light moon"><div className="haze" /></div>
      </div>
      <Lamp on={lampOn} onClick={() => setLamp(!lampOn)} />

      <button type="button" id="table-list" className="line-button" onClick={onList}><ListIcon /><span>List</span></button>
      <button type="button" id="up" ref={up} className="arrow" aria-label="Up to the bookshelf" title="Up to the bookshelf" onClick={onUp}><UpIcon /></button>

      {book ? (
        <>
          <TableBook key={book.id + picks} book={book} reasons={reasons[book.id]} entries={pages} today={today} isAli={isAli} corner={corner} opening={picks > 0} leaving={leavingId === book.id}
            draft={writing} onDraft={setDraft} onSave={save} onCancel={() => setDraft(null)} />
          <Pile books={[...pile].reverse()} onPick={pick} />
          <Pen isAli={isAli} writing={Boolean(writing)} label={pages?.[today] ? "Change today's entry" : "Write today's entry"} onClick={write} />
          {isAli && <div id="table-buttons"><button type="button" id="not-now" className="line-button" aria-disabled={Boolean(writing)} onClick={notNow}>Not now</button></div>}
        </>
      ) : emptyText && <p id="table-note">{emptyText}</p>}

      <p role="status" className="unseen">{said}</p>
      <TableAir here={here} hour={hour} night={night} lampOn={lampOn} busy={Boolean(writing || leavingId)} corner={corner} />
    </section>
  );
}

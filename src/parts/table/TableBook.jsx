// The open book on the table: what it is on the left, and the days on the right.
import { useEffect, useRef, useState } from 'react';
import { LeftIcon, LockIcon, RightIcon } from '../Icons.jsx';
import Reason from '../Reason.jsx';
import { dayBefore, dayName, daysBetween, inDays, longDay } from '../../lib/dates.js';
import { Clock } from '../../lib/clock.js';
import { frontOf } from '../../lib/covers.js';

export const MOST = 450; // letters in one entry. firestore.rules has the same number.
const DOTS = 21;         // the last three weeks

// draft is { day, text } while Ali writes, or null.
export default function TableBook({ book, reasons, entries, today, isAli, draft, opening, leaving, corner, onDraft, onSave, onCancel }) {
  const [page, setPage] = useState({ at: 0, turned: 0 });
  const area = useRef(null);
  const log = entries && !entries.failed ? entries : {};
  const started = Clock.dayKey(book.startedAt);

  // Today comes first, then every older day that has something written.
  const days = [today, ...Object.keys(log).filter((day) => day !== today).sort().reverse()];
  const at = draft ? 0 : Math.min(page.at, days.length - 1);
  const day = draft ? draft.day : days[at], text = log[day];
  const turn = (to) => { if (to >= 0 && to < days.length) setPage({ at: to, turned: page.turned + 1 }); };
  const writing = Boolean(draft);
  useEffect(() => { if (writing) setPage((old) => ({ at: 0, turned: old.turned + 1 })); }, [writing]);
  useEffect(() => { // the page that was just turned is a new one, so the keyboard goes there after the turn
    if (!writing) return;
    const pen = area.current;
    pen.focus({ preventScroll: true });
    pen.setSelectionRange(pen.value.length, pen.value.length);
  }, [writing, page.turned]);

  const dayNumber = daysBetween(started, day) + 1;
  const age = Math.max(0, daysBetween(started, today)), written = Object.keys(log).length;
  const dots = Array.from({ length: Math.min(DOTS, age + 1) }, (_, i) => dayBefore(today, i)).reverse();

  return (
    <section className="table-book" aria-label={book.name} style={{ '--cover': frontOf(book).cover }}>
      <div className={'halves' + (opening ? ' opening' : '') + (leaving ? ' leaving' : '')}>
        <div className="half left">
          <div className="sheet-of-paper">
            <div className="lamp-on-page" aria-hidden="true" />
            <div className="moon-on-page" aria-hidden="true" />
            <div>
              <h2>{book.name}</h2>
              <p className="day-number">Day {age + 1}</p>
              <p>Started {longDay(started)}</p>
              <p>Waited {inDays(Math.max(0, Math.floor((book.startedAt - book.at) / 86400000)))} on the bottom shelf</p>
              {book.hidden && <p className="only-me"><LockIcon />Only you can see this</p>}
            </div>
            <div className="whys">
              <div><h3>Why I hadn't started</h3><p><Reason of={reasons} which="notYet" /></p></div>
              <div><h3>Why I wanted to</h3><p><Reason of={reasons} which="why" /></p></div>
            </div>
          </div>
        </div>

        <div className="half right">
          <div className="sheet-of-paper">
            <div className="moon-on-page" aria-hidden="true" />
            <div className="corner" ref={corner} aria-hidden="true" />
            <div className={'day' + (page.turned ? ' turning' : '')} key={page.turned}>
              <div className="day-head"><h2>{dayName(day)}</h2><span>{dayNumber > 0 && 'Day ' + dayNumber}</span></div>

              {writing ? (
                <>
                  <textarea ref={area} className="lines" aria-label="Today's entry" maxLength={MOST} value={draft.text} onChange={(e) => onDraft({ ...draft, text: e.target.value })}
                    onKeyDown={(e) => { if (e.key === 'Escape' && draft.text.trim() === (text || '')) onCancel(); }} />
                  <div className="day-foot">
                    <span>{MOST - draft.text.length} left</span>
                    <span className="group">
                      <button type="button" className="page-button" onClick={onCancel}>Cancel</button>
                      <button type="button" className="page-button dark" onClick={() => { if (draft.text.trim()) onSave(draft.text.trim()); else area.current.focus(); }}>Save</button>
                    </span>
                  </div>
                </>
              ) : (
                <>
                  {text ? <p className={'lines entry' + (at === 0 ? ' wet' : '')} tabIndex="0">{text}</p>
                    : <div className="lines">{!entries ? '' : entries.failed ? "The pages didn't load. Check your internet and refresh." : 'Nothing written today yet.' + (isAli ? ' Click the pen.' : '')}</div>}
                  <p className="ink">{at > 0 ? 'The ink is dry.' : text && isAli ? 'The ink dries at 6 am. Click the pen to change it.' : ''}</p>
                  <div className="day-foot">
                    <button type="button" className="turn" aria-label="Older page" aria-disabled={at >= days.length - 1} onClick={() => turn(at + 1)}><LeftIcon /></button>
                    <div className="dots" role="img" aria-label={`Wrote on ${written} ${written === 1 ? 'day' : 'days'}`}>
                      {dots.map((key) => <i key={key} className={(log[key] ? 'full' : '') + (key === day ? ' now' : '')} />)}
                    </div>
                    <button type="button" className="turn" aria-label="Newer page" aria-disabled={at === 0} onClick={() => turn(at - 1)}><RightIcon /></button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

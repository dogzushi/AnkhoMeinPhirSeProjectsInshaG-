// An open book: read it, or write in it. book is null for a new one.
import { useEffect, useRef, useState } from 'react';
import { LockIcon } from './Icons.jsx';
import Reason from './Reason.jsx';
import { clockTime, longDate, waitingFor } from '../lib/dates.js';

const wordsOf = (book, reasons) => ({ name: book?.name ?? '', notYet: reasons?.notYet ?? '', why: reasons?.why ?? '', hidden: book?.hidden ?? false });
const trimmed = (words) => ({ name: words.name.trim(), notYet: words.notYet.trim(), why: words.why.trim(), hidden: words.hidden });
const same = (a, b) => JSON.stringify(trimmed(a)) === JSON.stringify(trimmed(b));

export default function OpenBook({ book, reasons, cover, isAli, bye, covered, onClose, onStart, onChange, onAdd }) {
  const [writing, setWriting] = useState(!book);
  const [words, setWords] = useState(() => wordsOf(book, reasons));
  const nameBox = useRef(null), putBack = useRef(null);
  const set = (key) => (e) => setWords({ ...words, [key]: e.target.value });

  useEffect(() => { (writing ? nameBox : putBack).current?.focus(); }, [writing]);

  const loaded = Boolean(reasons && !reasons.failed); // no editing before that, or it would save empty pages
  function edit() { setWords(wordsOf(book, reasons)); setWriting(true); }
  function save() {
    const written = trimmed(words);
    if (!written.name) { nameBox.current.focus(); return; }
    if (!book) { onAdd(written); return; }
    onChange(written);
    setWriting(false);
  }
  function onKeyDown(e) {
    if (e.key !== 'Escape') return;
    if (writing && !same(words, wordsOf(book, reasons))) return; // never throw away what was typed
    onClose();
  }

  return (
    <div id="veil" className={bye ? 'bye' : ''} role="dialog" aria-modal="true" aria-label={book ? book.name : 'New book'} data-mode={writing ? 'write' : 'read'} inert={covered} onKeyDown={onKeyDown}>
      <div id="spread" style={{ background: cover }}>
        <div className="paper paper-1">
          {writing ? (
            <>
              <div>
                <label htmlFor="name">Project name</label>
                <input id="name" ref={nameBox} type="text" maxLength="120" autoComplete="off" value={words.name} onChange={set('name')} />
              </div>
              <fieldset id="who">
                <legend>Who can see it?</legend>
                <div className="choices">
                  <label><input type="radio" name="who" checked={!words.hidden} onChange={() => setWords({ ...words, hidden: false })} /><span>Everyone</span></label>
                  <label><input type="radio" name="who" checked={words.hidden} onChange={() => setWords({ ...words, hidden: true })} /><span><LockIcon />Only me</span></label>
                </div>
              </fieldset>
              <p id="stamp">{book ? `Added ${longDate(book)} at ${clockTime(book)}` : 'The date and time are stamped when you put it on the shelf.'}</p>
            </>
          ) : (
            <>
              <h2 id="read-name">{book.name}</h2>
              <div>
                <div id="read-waiting">Waiting {waitingFor(book)}</div>
                <div id="read-added">{`Added ${longDate(book)}\nat ${clockTime(book)}`}</div>
                {book.hidden && <div className="only-me"><LockIcon />Only you can see this</div>}
              </div>
            </>
          )}
        </div>
        <div className="paper paper-2">
          {writing ? (
            <>
              <label htmlFor="not-yet">Why haven't I started yet?</label>
              <textarea id="not-yet" maxLength="2000" value={words.notYet} onChange={set('notYet')} />
            </>
          ) : (
            <>
              <h3>Why I haven't started yet</h3>
              <p id="read-not-yet" className="reason"><Reason of={reasons} which="notYet" /></p>
            </>
          )}
        </div>
        <div className="paper paper-3">
          {writing ? (
            <>
              <label htmlFor="why">Why is it my next project?</label>
              <textarea id="why" maxLength="2000" value={words.why} onChange={set('why')} />
            </>
          ) : (
            <>
              <h3>Why it's my next project</h3>
              <p id="read-why" className="reason"><Reason of={reasons} which="why" /></p>
            </>
          )}
        </div>
      </div>
      <div id="book-buttons">
        {writing ? (
          <>
            <button type="button" id="cancel" className="ghost" onClick={onClose}>Cancel</button>
            <button type="button" id="save" className="solid" onClick={save}>{book ? 'Save changes' : 'Put it on the shelf'}</button>
          </>
        ) : (
          <>
            <div>{isAli && loaded && <button type="button" id="edit" className="ghost" onClick={edit}>Edit</button>}</div>
            <div className="group">
              {isAli && <button type="button" id="start" className="solid gold" onClick={onStart}>Start right now</button>}
              <button type="button" id="put-back" ref={putBack} className="solid" onClick={onClose}>Put it back</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

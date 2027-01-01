// One book on the shelf, seen from its spine.
import { memo } from 'react';
import { LockIcon } from './Icons.jsx';
import { lookOf } from '../lib/marks.js';

function Book({ book, lifted, taken, leaving, spineRef, onFocus, onOpen }) {
  const look = lookOf(book);
  const line = { strokeLinejoin: 'round', vectorEffect: 'non-scaling-stroke' };
  const state = [lifted && 'lifted', taken && 'taken', leaving && 'leaving'].filter(Boolean);
  return (
    <button type="button" ref={spineRef} className={['book', ...state].join(' ')} data-id={book.id} disabled={leaving || undefined} onFocus={onFocus} onClick={onOpen}
      style={{ width: look.width, height: look.height, background: look.cover, color: look.ink }}>
      <span className="band" />
      <span className="spine-name" style={{ fontSize: look.textSize }}>{book.name}</span>
      {book.hidden && <span className="spine-lock" title="Only you can see this book"><LockIcon /><span className="unseen">Only you can see this book</span></span>}
      <svg className="marks" aria-hidden="true" viewBox="0 0 100 400" preserveAspectRatio="none" fill="none">
        <path className="crack-light" d={look.cracks} stroke={look.crackLight} strokeWidth="1.1" {...line} transform="translate(0.9 1)" opacity="0.55" />
        <path className="crack-dark" d={look.cracks} stroke={look.crackDark} strokeWidth="1.2" {...line} opacity="0.8" />
        <path className="specks" d={look.specks} stroke={look.dustInk} strokeWidth="2.6" strokeLinecap="round" vectorEffect="non-scaling-stroke" opacity="0.6" />
      </svg>
      <span className="dust" style={{
        opacity: look.dust,
        background: `linear-gradient(180deg, ${look.dustInk} 0%, transparent 13%), linear-gradient(180deg, rgba(196,184,168,.42) 0%, rgba(196,184,168,.15) 45%, rgba(196,184,168,.28) 100%)`
      }} />
      <span className="band" />
    </button>
  );
}
export default memo(Book, (a, b) => a.book === b.book && a.lifted === b.lifted && a.taken === b.taken && a.leaving === b.leaving);

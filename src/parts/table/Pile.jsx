// The other started books, closed, beside the open one.
import { frontOf } from '../../lib/covers.js';

export default function Pile({ books, onPick }) {
  const two = books.length > 1;
  return (
    <div className="pile-place">
      {books.map((book, i) => {
        const front = frontOf(book);
        return (
          <button type="button" className="pile" key={book.id} aria-label={'Open ' + book.name} onClick={() => onPick(book)}
            style={{ '--turn': (two ? i === 0 : false) ? 'rotate(5deg)' : 'rotate(-3deg)', '--cover': front.cover, '--top': two ? i * 118 : 60, color: front.ink }}>
            <svg aria-hidden="true" viewBox="0 0 170 216" fill="none" strokeLinecap="round" strokeLinejoin="round" stroke={front.foil}>
              <path d="M118 217v24l6 -6l6 6v-24z" fill={front.ribbon} stroke="none" />
              <path d="M30 10H152Q152 18 160 18V198Q152 198 152 206H30Q30 198 22 198V18Q30 18 30 10Z" strokeWidth="1.8" />
              <path d="M35 15H147Q148 22 155 23V193Q148 194 147 201H35Q34 194 27 193V23Q34 22 35 15Z" strokeWidth=".8" />
              <path d={front.lines} strokeWidth="1.7" />
              <path d={front.shapes} fill={front.foil} stroke="none" />
            </svg>
            <span>{book.name}</span>
          </button>
        );
      })}
    </div>
  );
}

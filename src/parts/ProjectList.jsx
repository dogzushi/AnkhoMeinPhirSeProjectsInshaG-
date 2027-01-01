// The second page: every project in a table.
import { LockIcon } from './Icons.jsx';
import Reason from './Reason.jsx';
import { clockTime, longDate, waitingFor } from '../lib/dates.js';

const BLANK_ROWS = [[70, 60, 75, 88, 80], [85, 50, 75, 64, 90], [60, 60, 75, 92, 58], [78, 55, 75, 70, 84], [66, 60, 75, 84, 70]];

export default function ProjectList({ books, reasons, waiting, gone, covered }) {
  return (
    <section id="list" className={'page to-right' + (gone ? ' gone' : '')} aria-label="All projects" inert={covered}>
      <div id="sheet" tabIndex="0" role="region" aria-label="Table of projects">
        <table>
          <thead>
            <tr>
              <th scope="col">Project</th>
              <th scope="col">Waiting</th>
              <th scope="col">Added</th>
              <th scope="col">Why I haven't started yet</th>
              <th scope="col">Why it's my next project</th>
            </tr>
          </thead>
          <tbody id="rows">
            {waiting
              ? BLANK_ROWS.map((widths, i) => <tr className="blank-row" key={i}>{widths.map((width, k) => <td key={k}><i style={{ width: width + '%' }} /></td>)}</tr>)
              : books.map((book) => <Row key={book.id} book={book} reasons={reasons[book.id]} />)}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Row({ book, reasons }) {
  const time = waitingFor(book);
  return (
    <tr>
      <th scope="row">{book.name}{book.hidden && <span className="only-me"><LockIcon />Only you</span>}</th>
      <td>{time[0].toUpperCase() + time.slice(1)}</td>
      <td><div>{longDate(book)}</div><div>{clockTime(book)}</div></td>
      <td><Reason of={reasons} which="notYet" /></td>
      <td><Reason of={reasons} which="why" /></td>
    </tr>
  );
}

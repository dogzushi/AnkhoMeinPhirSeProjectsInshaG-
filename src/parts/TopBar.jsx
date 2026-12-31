import { ListIcon, ShelfIcon, SunAndMoon } from './Icons.jsx';

export default function TopBar({ onList, isAli, night, covered, onPage, onAdd, onAli, onMode }) {
  return (
    <header id="bar" inert={covered}>
      <h1 className="unseen">Next projects</h1>
      <div className="group">
        <button type="button" id="page-button" className="line-button" onClick={onPage}>
          {onList ? <ShelfIcon /> : <ListIcon />}
          <span>{onList ? 'Bookshelf' : 'List'}</span>
        </button>
        {!onList && (
          <div id="add-wrap">
            <button type="button" id="add" aria-disabled={!isAli} aria-describedby={isAli ? undefined : 'only-ali'} onClick={onAdd}>Add a book</button>
            <div id="only-ali" role="tooltip">Only Ali can change us for now</div>
          </div>
        )}
      </div>
      <div className="group">
        <button type="button" id="ali" className="line-button" onClick={onAli}>{isAli ? 'Log out' : 'Ali?'}</button>
        <button type="button" id="mode" className="line-button" onClick={onMode}>
          <SunAndMoon />
          <span>{night ? 'Light mode' : 'Dark mode'}</span>
        </button>
      </div>
    </header>
  );
}

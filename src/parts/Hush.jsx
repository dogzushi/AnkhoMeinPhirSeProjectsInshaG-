// The blurred messages: the greeting, and "Really? You're starting it?"
import { useEffect, useRef } from 'react';

export default function Hush({ title, line, yes, hasMaybe, bye, ready, quiet, onEnd }) {
  const button = useRef(null);
  useEffect(() => { if (ready) button.current.focus(quiet ? { focusVisible: false } : undefined); }, [ready, quiet]);
  return (
    <div id="hush" className={'blurred' + (bye ? ' bye' : '')} role="dialog" aria-modal="true" aria-labelledby="hush-title" onKeyDown={(e) => { if (e.key === 'Escape') onEnd(true); }}>
      <h2 id="hush-title">{title}</h2>
      <p id="hush-line">{line}</p>
      <div className="group">
        <button type="button" id="hush-yes" ref={button} className="big" onClick={() => onEnd(false)}>{yes}</button>
        {hasMaybe && <button type="button" id="hush-maybe" className="big outline" onClick={() => onEnd(false)}>Maybe</button>}
      </div>
    </div>
  );
}

// Ali's login. The password goes straight to Firebase and is never kept.
import { useEffect, useRef, useState } from 'react';
import { logIn } from '../lib/store.js';

export default function Login({ bye, onClose }) {
  const [note, setNote] = useState('');
  const email = useRef(null), password = useRef(null), checking = useRef(false);
  useEffect(() => { email.current.focus(); }, []);

  function close() { password.current.value = ''; onClose(); }
  async function onSubmit(e) {
    e.preventDefault();
    if (checking.current) return;
    const who = email.current.value.trim(), secret = password.current.value;
    if (!who || !secret) {
      setNote('Fill in both boxes first.');
      (who ? password : email).current.focus();
      return;
    }
    checking.current = true;
    setNote('Checking...');
    const problem = await logIn(who, secret);
    checking.current = false;
    if (!password.current) return; // it was closed while checking
    setNote(problem);
    if (problem) password.current.select();
    else close();
  }

  return (
    <div id="login" className={'blurred' + (bye ? ' bye' : '')} role="dialog" aria-modal="true" aria-labelledby="login-title" onKeyDown={(e) => { if (e.key === 'Escape') close(); }}>
      <form id="login-form" noValidate onSubmit={onSubmit}>
        <h2 id="login-title">Is that you, Ali?</h2>
        <label htmlFor="email">Email</label>
        <input id="email" ref={email} type="email" autoComplete="username" />
        <label htmlFor="password">Password</label>
        <input id="password" ref={password} type="password" autoComplete="current-password" />
        <p id="login-note" role="alert">{note}</p>
        <div className="group">
          <button type="submit" id="log-in" className="big">Log in</button>
          <button type="button" id="not-me" className="big outline" onClick={close}>Not me</button>
        </div>
      </form>
    </div>
  );
}

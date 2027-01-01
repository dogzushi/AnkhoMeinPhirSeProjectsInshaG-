// Everything that talks to Firebase: loading the books, saving them, and the login.
// No other file knows about Firebase, so if the database ever changes, only this file does.
//
// Each person has a locker (firestore.rules shows the whole plan):
//   users/{uid}/books/{book}                  what the shelf needs: name, look, shelf, dates, and hidden
//   users/{uid}/books/{book}/pages/reasons    the two answers, loaded only when somebody wants to read them
//   users/{uid}/books/{book}/entries/{day}    what was written on the table that day, one a day, like 2026-12-31
import { firebaseConfig, aliUid } from './firebase-config.js';

let auth, db; // the login and the database
let A, F;     // Firebase's own functions, for the login (A) and the database (F)

// False until firebase-config.js is filled in.
export const isSetUp = ![...Object.values(firebaseConfig), aliUid].some((value) => value.includes('PASTE'));

const locker = () => F.doc(db, 'users', aliUid);
const booksOf = () => F.collection(db, 'users', aliUid, 'books');
const bookAt = (id) => F.doc(booksOf(), id);
const reasonsOf = (id) => F.doc(booksOf(), id, 'pages', 'reasons');
const entriesOf = (id) => F.collection(db, 'users', aliUid, 'books', id, 'entries');

// onBooks(list) runs now and again every time a book changes.
// Ali gets every book. Visitors only get the ones that are not hidden.
// onAli(true or false) runs when Ali logs in or out.
// Gives back a function that stops listening.
export function connect({ onBooks, onAli, onError }) {
  let stopped = false;
  const stops = [];

  (async () => {
    try {
      // Firebase is big, so it loads on its own while the room is already on the screen.
      const [App, AuthPart, StorePart] = await Promise.all([import('firebase/app'), import('firebase/auth'), import('firebase/firestore')]);
      if (stopped) return;
      A = AuthPart;
      F = StorePart;
      const again = App.getApps().length > 0; // only while developing, when this file is saved
      const app = App.initializeApp(firebaseConfig);
      auth = A.getAuth(app);
      // Keeps a copy on the laptop: books show without internet, and changes wait there until it is back.
      db = again ? F.getFirestore(app) : F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) });
    } catch (error) {
      if (!stopped) onError(error);
      return;
    }

    let stopBooks = () => {};
    stops.push(() => stopBooks());
    const listen = (isAli) => {
      stopBooks();
      const wanted = isAli ? booksOf() : F.query(booksOf(), F.where('hidden', '==', false));
      stopBooks = F.onSnapshot(wanted, { includeMetadataChanges: true }, (snapshot) => {
        // Empty, but only because Firebase has not been reached yet
        if (snapshot.empty && snapshot.metadata.fromCache) { onError({ code: 'offline' }); return; }
        if (isAli && !snapshot.metadata.fromCache) markPublic(snapshot.docs, onError);
        onBooks(snapshot.docs.map((doc) => {
          const data = doc.data({ serverTimestamps: 'estimate' });
          return { id: doc.id, name: data.name, look: data.look, shelf: data.shelf, hidden: data.hidden === true, at: data.addedAt.toMillis(), startedAt: data.startedAt?.toMillis() };
        }).sort((a, b) => a.at - b.at));
      }, onError);
    };

    stops.push(A.onAuthStateChanged(auth, (user) => {
      const isAli = user !== null && user.uid === aliUid;
      onAli(isAli);
      listen(isAli);
      if (isAli) moveIn().catch((error) => { if (error.code !== 'unavailable') onError(error); }); // offline: next time
    }));
  })();

  return () => { stopped = true; stops.forEach((stop) => stop()); };
}

// Books from before hiding was possible don't say whether they are hidden. They were public, so they stay public.
let marked = false;
function markPublic(docs, onError) {
  const unmarked = docs.filter((doc) => doc.data().hidden === undefined);
  if (marked || !unmarked.length) return;
  marked = true;
  const batch = F.writeBatch(db);
  unmarked.forEach((doc) => batch.update(doc.ref, { hidden: false }));
  batch.commit().catch(onError);
}

// Copies the books of the first version into the locker, once. The old ones stay where they are.
async function moveIn() {
  if ((await F.getDoc(locker())).exists()) return;
  const old = await F.getDocsFromServer(F.collection(db, 'books'));
  // All or nothing: if anything goes wrong, nothing is copied and it tries again next time.
  await F.runTransaction(db, async (all) => {
    if ((await all.get(locker())).exists()) return;
    all.set(locker(), { name: 'Ali', joined: F.serverTimestamp() });
    old.forEach((doc) => {
      const { name, look, addedAt, notYet, why } = doc.data();
      all.set(bookAt(doc.id), { name, look, addedAt, shelf: 'waiting', hidden: false });
      all.set(reasonsOf(doc.id), { notYet, why });
    });
  });
}

// onReasons({ notYet, why }) runs now and again every time they change.
export function watchReasons(id, onReasons, onError) {
  return F.onSnapshot(reasonsOf(id), { includeMetadataChanges: true }, (doc) => {
    if (doc.exists()) onReasons({ notYet: doc.data().notYet, why: doc.data().why });
    else if (!doc.metadata.fromCache) onReasons({ notYet: '', why: '' });
    else onError({ code: 'offline' });
  }, onError);
}

// onEntries({ '2026-12-31': 'text', ... }) runs now and again every time one is written.
export function watchEntries(id, onEntries, onError) {
  return F.onSnapshot(entriesOf(id), (entries) => {
    onEntries(Object.fromEntries(entries.docs.map((entry) => [entry.id, entry.data().text])));
  }, onError);
}

/* ---------- Changing the books ---------- */
// A batch saves everything in it together, or nothing.

// words is { name, notYet, why, hidden }. Firebase stamps the time itself.
export async function addBook({ name, notYet, why, hidden }, look) {
  const batch = F.writeBatch(db), book = F.doc(booksOf());
  batch.set(book, { name, look, hidden, shelf: 'waiting', addedAt: F.serverTimestamp() });
  batch.set(reasonsOf(book.id), { notYet, why });
  return batch.commit();
}

export async function changeBook(id, { name, notYet, why, hidden }) {
  const batch = F.writeBatch(db);
  batch.update(bookAt(id), { name, hidden });
  batch.set(reasonsOf(id), { notYet, why }, { merge: true });
  return batch.commit();
}

export async function startBook(id) {
  return F.updateDoc(bookAt(id), { shelf: 'started', startedAt: F.serverTimestamp() });
}

// Back to the shelf. Everything that was written stays with the book.
export async function shelveBook(id) {
  return F.updateDoc(bookAt(id), { shelf: 'waiting' });
}

// Writes the entry of one day, or changes it.
export async function writeEntry(id, day, text) {
  return F.setDoc(F.doc(entriesOf(id), day), { text, writtenAt: F.serverTimestamp() });
}

/* ---------- The login ---------- */

// Gives back '' when it worked, or a message to show.
export async function logIn(email, password) {
  if (!isSetUp) return 'Firebase is not connected yet.';
  if (!auth) return 'Still connecting. Try again in a moment.';
  try {
    const { user } = await A.signInWithEmailAndPassword(auth, email, password);
    if (user.uid === aliUid) return '';
    await A.signOut(auth);
    return "That doesn't look like Ali.";
  } catch (error) {
    if (error.code === 'auth/network-request-failed') return 'No internet right now. Try again.';
    if (error.code === 'auth/too-many-requests') return 'Too many tries. Wait a bit, then try again.';
    if (error.code === 'auth/operation-not-allowed') return 'Email login is off in Firebase.';
    return "That doesn't look like Ali.";
  }
}

export async function logOut() {
  return A.signOut(auth);
}

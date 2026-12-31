// Everything that talks to Firebase: loading the books, saving them, and the login.
// No other file knows about Firebase, so if the database ever changes, only this file does.
import { firebaseConfig, aliUid } from './firebase-config.js';

let auth, books; // the login, and the "books" collection
let A, F;        // Firebase's own functions, for the login (A) and the database (F)

// False until firebase-config.js is filled in.
export const isSetUp = ![...Object.values(firebaseConfig), aliUid].some((value) => value.includes('PASTE'));

// onBooks(list) runs now and again every time a book changes.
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
      const app = App.initializeApp(firebaseConfig);
      auth = A.getAuth(app);
      books = F.collection(F.getFirestore(app), 'books');
    } catch (error) {
      if (!stopped) onError(error);
      return;
    }

    stops.push(A.onAuthStateChanged(auth, (user) => onAli(user !== null && user.uid === aliUid)));

    stops.push(F.onSnapshot(F.query(books, F.orderBy('addedAt')), { includeMetadataChanges: true }, (snapshot) => {
      // Empty, but only because Firebase has not been reached yet
      if (snapshot.empty && snapshot.metadata.fromCache) { onError({ code: 'offline' }); return; }
      onBooks(snapshot.docs.map((doc) => {
        const data = doc.data({ serverTimestamps: 'estimate' });
        return { id: doc.id, name: data.name, notYet: data.notYet, why: data.why, look: data.look, at: data.addedAt.toMillis() };
      }));
    }, onError));
  })();

  return () => { stopped = true; stops.forEach((stop) => stop()); };
}

// words is { name, notYet, why }. Firebase stamps the time itself.
export async function addBook(words, look) {
  return F.addDoc(books, { ...words, look, addedAt: F.serverTimestamp() });
}

export async function changeBook(id, words) {
  return F.updateDoc(F.doc(books, id), words);
}

export async function takeBookAway(id) {
  return F.deleteDoc(F.doc(books, id));
}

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

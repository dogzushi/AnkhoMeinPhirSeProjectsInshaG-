// Everything that talks to Firebase: loading the books, saving them, and the login.
import { firebaseConfig, aliUid } from './firebase-config.js';

const CDN = 'https://www.gstatic.com/firebasejs/13.5.1/';

let auth, books; // the login, and the "books" collection
let A, F;        // Firebase's own functions, for the login (A) and the database (F)

// False until firebase-config.js is filled in.
export const isSetUp = ![...Object.values(firebaseConfig), aliUid].some((value) => value.includes('PASTE'));

// onBooks(list) runs now and again every time a book changes.
// onAli(true or false) runs when Ali logs in or out.
export async function connect({ onBooks, onAli, onError }) {
  try {
    const App = await import(CDN + 'firebase-app.js');
    [A, F] = await Promise.all([import(CDN + 'firebase-auth.js'), import(CDN + 'firebase-firestore.js')]);
    const app = App.initializeApp(firebaseConfig);
    auth = A.getAuth(app);
    books = F.collection(F.getFirestore(app), 'books');
  } catch (error) {
    onError(error);
    return;
  }

  A.onAuthStateChanged(auth, (user) => onAli(user !== null && user.uid === aliUid));

  F.onSnapshot(F.query(books, F.orderBy('addedAt')), { includeMetadataChanges: true }, (snapshot) => {
    // Empty, but only because Firebase has not been reached yet
    if (snapshot.empty && snapshot.metadata.fromCache) { onError({ code: 'offline' }); return; }
    onBooks(snapshot.docs.map((doc) => {
      const data = doc.data({ serverTimestamps: 'estimate' });
      return { id: doc.id, name: data.name, notYet: data.notYet, why: data.why, look: data.look, at: data.addedAt.toMillis() };
    }));
  }, onError);
}

// words is { name, notYet, why }. Firebase stamps the time itself.
export function addBook(words, look) {
  return F.addDoc(books, { ...words, look, addedAt: F.serverTimestamp() });
}

export function changeBook(id, words) {
  return F.updateDoc(F.doc(books, id), words);
}

export function takeBookAway(id) {
  return F.deleteDoc(F.doc(books, id));
}

// Gives back '' when it worked, or a message to show.
export async function logIn(email, password) {
  if (!isSetUp) return 'Firebase is not connected yet. See README.md.';
  if (!auth) return 'Still connecting. Try again in a moment.';
  try {
    const { user } = await A.signInWithEmailAndPassword(auth, email, password);
    if (user.uid === aliUid) return '';
    await A.signOut(auth);
    return "That doesn't look like Ali.";
  } catch (error) {
    if (error.code === 'auth/network-request-failed') return 'No internet right now. Try again.';
    if (error.code === 'auth/too-many-requests') return 'Too many tries. Wait a bit, then try again.';
    if (error.code === 'auth/operation-not-allowed') return 'Email login is off in Firebase. See README.md.';
    return "That doesn't look like Ali.";
  }
}

export function logOut() {
  return A.signOut(auth);
}

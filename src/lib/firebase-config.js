// The only file you need to fill in. README.md says where each value comes from.
//
// These values are safe to be public. They only say WHICH Firebase project to
// talk to. Your password is never written here. What protects the books is
// firestore.rules, which only lets your own account change them.

export const firebaseConfig = {
  apiKey: "AIzaSyDwW5FJbPaAedUB10wVb4Fk8RW8mLypXNc",
  authDomain: "nextprojects-3d80f.firebaseapp.com",
  projectId: "nextprojects-3d80f",
  storageBucket: "nextprojects-3d80f.firebasestorage.app",
  messagingSenderId: "634427113942",
  appId: "1:634427113942:web:91639731ae30296b6aa477"
};

// Your User UID from Firebase > Authentication > Users.
// The same UID also goes into firestore.rules.
export const aliUid = 'LhAI0WdawlQMn8sGq2BzIHc7Iu33';

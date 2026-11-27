import { loadFirebase } from '../../services/firebase';
import { readJson, removeKey, writeJson } from '../../utils/storage';

// Remembers that this browser had a signed-in user, so guests never download Firebase just to learn they're guests.
const AUTH_HINT_KEY = 'hnr:auth:hint';

export const hasAuthHint = () => readJson(AUTH_HINT_KEY) === true;
const setAuthHint = (signedIn) => (signedIn ? writeJson(AUTH_HINT_KEY, true) : removeKey(AUTH_HINT_KEY));

// Redux only ever sees these plain fields, never the (non-serializable) Firebase User object.
export function toPlainUser(firebaseUser) {
  if (!firebaseUser) return null;
  return {
    uid: firebaseUser.uid,
    email: firebaseUser.email ?? null,
    displayName: firebaseUser.displayName ?? null,
    photoURL: firebaseUser.photoURL ?? null,
  };
}

export async function signUpWithEmail({ email, password, displayName }) {
  const { auth, authModule } = await loadFirebase();
  const credential = await authModule.createUserWithEmailAndPassword(auth, email, password);
  if (displayName) await authModule.updateProfile(credential.user, { displayName });
  setAuthHint(true);
  return { ...toPlainUser(credential.user), displayName: displayName || credential.user.displayName };
}

export async function logInWithEmail({ email, password }) {
  const { auth, authModule } = await loadFirebase();
  const credential = await authModule.signInWithEmailAndPassword(auth, email, password);
  setAuthHint(true);
  return toPlainUser(credential.user);
}

export async function logInWithGoogle() {
  const { auth, authModule } = await loadFirebase();
  const credential = await authModule.signInWithPopup(auth, new authModule.GoogleAuthProvider());
  setAuthHint(true);
  return toPlainUser(credential.user);
}

export async function logOutUser() {
  const { auth, authModule } = await loadFirebase();
  await authModule.signOut(auth);
  setAuthHint(false);
}

let unsubscribe = null;

export async function watchAuthState(onChange) {
  if (unsubscribe) return;
  const { auth, authModule } = await loadFirebase();
  unsubscribe = authModule.onAuthStateChanged(auth, (firebaseUser) => {
    setAuthHint(Boolean(firebaseUser));
    onChange(toPlainUser(firebaseUser));
  });
}

const AUTH_ERRORS = {
  'auth/invalid-credential': 'Wrong email or password.',
  'auth/wrong-password': 'Wrong email or password.',
  'auth/user-not-found': 'Wrong email or password.',
  'auth/invalid-email': 'That email address doesn’t look right.',
  'auth/email-already-in-use': 'An account with this email already exists. Try logging in.',
  'auth/weak-password': 'Please choose a stronger password (at least 6 characters).',
  'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
  'auth/network-request-failed': 'Network problem. Check your connection and try again.',
  'auth/popup-closed-by-user': 'Google sign-in was cancelled.',
  'auth/popup-blocked': 'The sign-in popup was blocked by the browser.',
  'app/not-configured': 'Login isn’t set up for this deployment. You can keep using the app as a guest.',
};

export function getAuthErrorMessage(error) {
  if (AUTH_ERRORS[error?.code]) return AUTH_ERRORS[error.code];
  // A failed dynamic import of the Firebase chunk usually means we're offline.
  if (error instanceof TypeError) return AUTH_ERRORS['auth/network-request-failed'];
  return 'Something went wrong. Please try again.';
}

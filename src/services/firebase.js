const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

let firebasePromise = null;

// Firebase is one of the heaviest dependencies and guests never need it, so it's loaded with a
// dynamic import the first time someone logs in (or a returning user's session is restored).
export function loadFirebase() {
  if (!isFirebaseConfigured) {
    return Promise.reject(Object.assign(new Error('Firebase is not configured'), { code: 'app/not-configured' }));
  }

  firebasePromise ??= Promise.all([import('firebase/app'), import('firebase/auth'), import('firebase/firestore')])
    .then(([appModule, authModule, firestoreModule]) => {
      const app = appModule.getApps()[0] ?? appModule.initializeApp(firebaseConfig);
      return {
        auth: authModule.getAuth(app),
        db: firestoreModule.getFirestore(app),
        authModule,
        firestoreModule,
      };
    })
    .catch((error) => {
      // Allow a retry later (e.g. the chunk failed to download while offline).
      firebasePromise = null;
      throw error;
    });

  return firebasePromise;
}

import { loadFirebase } from '../firebase';

// Firestore batches are capped at 500 writes.
const BATCH_LIMIT = 500;

// Bookmarks are stored at users/{uid}/bookmarks/{storyId}; firestore.rules restricts access to the owner.
export function createFirestoreRepository(uid) {
  async function getBookmarksRef() {
    const { db, firestoreModule } = await loadFirebase();
    return { db, fs: firestoreModule, collectionRef: firestoreModule.collection(db, 'users', uid, 'bookmarks') };
  }

  return {
    owner: uid,

    async listBookmarks() {
      const { fs, collectionRef } = await getBookmarksRef();
      const snapshot = await fs.getDocs(fs.query(collectionRef, fs.orderBy('savedAt', 'desc')));
      return snapshot.docs.map((doc) => doc.data());
    },

    async addBookmark(bookmark) {
      const { fs, collectionRef } = await getBookmarksRef();
      await fs.setDoc(fs.doc(collectionRef, String(bookmark.storyId)), bookmark);
      return bookmark;
    },

    async removeBookmark(storyId) {
      const { fs, collectionRef } = await getBookmarksRef();
      await fs.deleteDoc(fs.doc(collectionRef, String(storyId)));
    },

    async updateBookmarkNote(storyId, note) {
      const { fs, collectionRef } = await getBookmarksRef();
      await fs.updateDoc(fs.doc(collectionRef, String(storyId)), { note });
    },

    // Used by the guest -> account merge: one batched write instead of N separate requests.
    async saveBookmarks(bookmarks) {
      const { db, fs, collectionRef } = await getBookmarksRef();
      for (let start = 0; start < bookmarks.length; start += BATCH_LIMIT) {
        const batch = fs.writeBatch(db);
        bookmarks
          .slice(start, start + BATCH_LIMIT)
          .forEach((bookmark) => batch.set(fs.doc(collectionRef, String(bookmark.storyId)), bookmark));
        await batch.commit();
      }
    },
  };
}

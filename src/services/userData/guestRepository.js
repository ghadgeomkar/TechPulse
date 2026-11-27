import { readJson, removeKey, writeJson } from '../../utils/storage';

// Guest bookmarks live only in this browser. The stored value is versioned so a future shape
// change can migrate old data instead of crashing on it.
const STORAGE_KEY = 'hnr:guest:bookmarks';
const VERSION = 1;

function readAll() {
  const stored = readJson(STORAGE_KEY);
  if (stored?.version !== VERSION || !Array.isArray(stored.items)) return [];
  return stored.items;
}

function writeAll(items) {
  writeJson(STORAGE_KEY, { version: VERSION, items });
}

const newestFirst = (a, b) => b.savedAt - a.savedAt;

// Same async interface as the Firestore repository, so hooks don't care which one they get.
export const guestRepository = {
  owner: 'guest',

  async listBookmarks() {
    return [...readAll()].sort(newestFirst);
  },

  async addBookmark(bookmark) {
    const items = readAll().filter((item) => item.storyId !== bookmark.storyId);
    writeAll([...items, bookmark]);
    return bookmark;
  },

  async removeBookmark(storyId) {
    writeAll(readAll().filter((item) => item.storyId !== storyId));
  },

  async updateBookmarkNote(storyId, note) {
    writeAll(readAll().map((item) => (item.storyId === storyId ? { ...item, note } : item)));
  },

  async clearBookmarks() {
    removeKey(STORAGE_KEY);
  },
};

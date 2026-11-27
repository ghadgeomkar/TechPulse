import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import { del, get, set } from 'idb-keyval';
import { ONE_DAY } from './queryClient';
import { PERSISTED_ROOT_KEYS } from '../services/queryKeys';

// IndexedDB instead of localStorage: it's async (doesn't block the main thread) and has far more room.
// Every call is guarded because IndexedDB can be missing or blocked (private mode, disabled storage).
const idbStorage = {
  getItem: async (key) => {
    try {
      return (await get(key)) ?? null;
    } catch {
      return null;
    }
  },
  setItem: async (key, value) => {
    try {
      await set(key, value);
    } catch {
      // persistence is an optimization; the app works without it
    }
  },
  removeItem: async (key) => {
    try {
      await del(key);
    } catch {
      // ignore
    }
  },
};

const persister = createAsyncStoragePersister({
  storage: idbStorage,
  key: 'hnr:query-cache',
  // Writing the whole cache on every change would be wasteful; batch writes every 2s.
  throttleTime: 2000,
});

export const persistOptions = {
  persister,
  maxAge: ONE_DAY,
  // A new app version may change data shapes, so it discards the old cache.
  buster: __APP_VERSION__,
  dehydrateOptions: {
    // Only small, reusable data is persisted (feed id lists + story items) so reloads paint instantly.
    // Comment trees and search results are large and short-lived, so they stay in memory only.
    shouldDehydrateQuery: (query) =>
      query.state.status === 'success' && PERSISTED_ROOT_KEYS.includes(query.queryKey[0]),
  },
};

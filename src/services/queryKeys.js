// One place for every React Query key. Shared keys are what make deduplication work:
// the feed, the story page and bookmarks all ask for ['item', id], so each item is fetched once.
export const queryKeys = {
  feedIds: (feed) => ['feed-ids', feed],
  feedPages: (feed) => ['feed-pages', feed],
  item: (id) => ['item', Number(id)],
  commentTree: (id) => ['comment-tree', Number(id)],
  search: (filters) => ['search', filters],
  user: (id) => ['user', id],
  userSubmissions: (id) => ['user-submissions', id],
  bookmarks: (owner) => ['bookmarks', owner],
};

// Only these are persisted to IndexedDB (see app/persister.js).
export const PERSISTED_ROOT_KEYS = ['feed-ids', 'item'];

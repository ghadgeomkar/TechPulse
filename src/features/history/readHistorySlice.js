import { createSelector, createSlice } from '@reduxjs/toolkit';

// Read history lives in localStorage on every device, even for signed-in users:
// syncing it would cost a Firestore write on every click for a purely cosmetic feature.
export const MAX_HISTORY = 2000;

const readHistorySlice = createSlice({
  name: 'readHistory',
  initialState: { entries: [] },
  reducers: {
    markRead: {
      reducer(state, action) {
        const { id, readAt } = action.payload;
        // Newest first, one entry per story, capped so storage can't grow forever.
        const rest = state.entries.filter((entry) => entry.id !== id);
        state.entries = [{ id, readAt }, ...rest].slice(0, MAX_HISTORY);
      },
      prepare(id) {
        return { payload: { id: Number(id), readAt: Date.now() } };
      },
    },
    clearHistory(state) {
      state.entries = [];
    },
  },
});

export const { markRead, clearHistory } = readHistorySlice.actions;
export default readHistorySlice.reducer;

export function loadReadHistory(saved) {
  if (!Array.isArray(saved?.entries)) return { entries: [] };
  return {
    entries: saved.entries
      .filter((entry) => Number.isFinite(entry?.id))
      .slice(0, MAX_HISTORY),
  };
}

// Memoized so every StoryRow gets an O(1) lookup and the Set is rebuilt only when history changes.
export const selectReadIds = createSelector(
  (state) => state.readHistory.entries,
  (entries) => new Set(entries.map((entry) => entry.id)),
);

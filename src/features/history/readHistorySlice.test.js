import { describe, expect, it } from 'vitest';
import reducer, { MAX_HISTORY, loadReadHistory, markRead, selectReadIds } from './readHistorySlice';

describe('readHistory slice', () => {
  it('records a read story newest first, without duplicates', () => {
    let state = reducer(undefined, markRead(1));
    state = reducer(state, markRead(2));
    state = reducer(state, markRead(1));
    expect(state.entries.map((entry) => entry.id)).toEqual([1, 2]);
  });

  it('caps history at 2000 entries, dropping the oldest', () => {
    let state = { entries: Array.from({ length: MAX_HISTORY }, (_, index) => ({ id: index, readAt: index })) };
    state = reducer(state, markRead(99999));
    expect(state.entries).toHaveLength(MAX_HISTORY);
    expect(state.entries[0].id).toBe(99999);
    expect(state.entries.some((entry) => entry.id === MAX_HISTORY - 1)).toBe(false);
  });

  it('ignores corrupted saved data', () => {
    expect(loadReadHistory({ entries: [{ id: 'nope' }, { id: 3, readAt: 1 }] }).entries).toEqual([{ id: 3, readAt: 1 }]);
    expect(loadReadHistory('garbage')).toEqual({ entries: [] });
  });

  it('exposes read ids as a memoized Set', () => {
    const state = { readHistory: reducer(undefined, markRead(7)) };
    const ids = selectReadIds(state);
    expect(ids.has(7)).toBe(true);
    expect(selectReadIds(state)).toBe(ids);
  });
});

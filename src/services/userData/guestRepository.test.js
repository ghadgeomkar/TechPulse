import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { guestRepository } from './guestRepository';
import { resetStorageForTests } from '../../utils/storage';

const bookmark = (storyId, savedAt = storyId) => ({
  storyId,
  title: `Story ${storyId}`,
  url: null,
  by: 'pg',
  score: 1,
  time: 1,
  savedAt,
  note: '',
});

describe('guestRepository', () => {
  beforeEach(() => resetStorageForTests(undefined));
  afterEach(() => resetStorageForTests(undefined));

  it('adds, lists (newest first), updates and removes bookmarks', async () => {
    await guestRepository.addBookmark(bookmark(1, 100));
    await guestRepository.addBookmark(bookmark(2, 200));
    expect((await guestRepository.listBookmarks()).map((b) => b.storyId)).toEqual([2, 1]);

    await guestRepository.updateBookmarkNote(1, 'read later');
    expect((await guestRepository.listBookmarks()).find((b) => b.storyId === 1).note).toBe('read later');

    await guestRepository.removeBookmark(2);
    expect((await guestRepository.listBookmarks()).map((b) => b.storyId)).toEqual([1]);
  });

  it('stores a versioned shape under the guest namespace', async () => {
    await guestRepository.addBookmark(bookmark(1));
    const stored = JSON.parse(window.localStorage.getItem('hnr:guest:bookmarks'));
    expect(stored).toMatchObject({ version: 1, items: [{ storyId: 1 }] });
  });

  it('does not duplicate a story saved twice', async () => {
    await guestRepository.addBookmark(bookmark(1));
    await guestRepository.addBookmark(bookmark(1));
    expect(await guestRepository.listBookmarks()).toHaveLength(1);
  });

  it('falls back to memory when localStorage is unavailable', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError');
    });
    resetStorageForTests(undefined);

    await guestRepository.addBookmark(bookmark(5));
    expect((await guestRepository.listBookmarks()).map((b) => b.storyId)).toEqual([5]);
  });

  it('treats unknown stored versions as empty instead of crashing', async () => {
    window.localStorage.setItem('hnr:guest:bookmarks', JSON.stringify({ version: 99, items: 'weird' }));
    expect(await guestRepository.listBookmarks()).toEqual([]);
  });
});

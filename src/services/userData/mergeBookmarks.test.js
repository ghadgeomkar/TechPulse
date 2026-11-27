import { describe, expect, it, vi } from 'vitest';
import { mergeGuestBookmarks, unionBookmarks } from './mergeBookmarks';

const bookmark = (storyId, savedAt, note = '') => ({ storyId, title: `S${storyId}`, savedAt, note });

// In-memory stand-in for either repository.
function memoryRepo(initial = []) {
  let items = [...initial];
  return {
    listBookmarks: vi.fn(async () => [...items]),
    saveBookmarks: vi.fn(async (list) => {
      const byId = new Map(items.map((item) => [item.storyId, item]));
      list.forEach((item) => byId.set(item.storyId, item));
      items = [...byId.values()];
    }),
    clearBookmarks: vi.fn(async () => {
      items = [];
    }),
  };
}

describe('unionBookmarks', () => {
  it('unions by storyId, keeping the earlier savedAt and any note', () => {
    const merged = unionBookmarks(
      [bookmark(1, 500), bookmark(2, 100, 'account note')],
      [bookmark(1, 300, 'guest note'), bookmark(2, 50, 'guest note'), bookmark(3, 400)],
    );
    expect(merged).toEqual([
      bookmark(1, 300, 'guest note'),
      bookmark(3, 400),
      bookmark(2, 50, 'account note'),
    ].sort((a, b) => b.savedAt - a.savedAt));
  });
});

describe('mergeGuestBookmarks', () => {
  it('writes the union to the account in one batch, then clears guest data', async () => {
    const guest = memoryRepo([bookmark(1, 10), bookmark(2, 20)]);
    const account = memoryRepo([bookmark(2, 5)]);

    const result = await mergeGuestBookmarks(guest, account);

    expect(result.mergedCount).toBe(2);
    expect(account.saveBookmarks).toHaveBeenCalledTimes(1);
    expect((await account.listBookmarks()).map((b) => b.storyId).sort()).toEqual([1, 2]);
    expect(guest.clearBookmarks).toHaveBeenCalled();
  });

  it('is idempotent: running it again changes nothing', async () => {
    const guest = memoryRepo([bookmark(1, 10)]);
    const account = memoryRepo();
    await mergeGuestBookmarks(guest, account);
    const afterFirst = await account.listBookmarks();

    await mergeGuestBookmarks(guest, account);
    expect(await account.listBookmarks()).toEqual(afterFirst);
    expect(account.saveBookmarks).toHaveBeenCalledTimes(1);
  });

  it('keeps guest data when the account write fails', async () => {
    const guest = memoryRepo([bookmark(1, 10)]);
    const account = memoryRepo();
    account.saveBookmarks.mockRejectedValueOnce(new Error('offline'));

    await expect(mergeGuestBookmarks(guest, account)).rejects.toThrow('offline');
    expect(guest.clearBookmarks).not.toHaveBeenCalled();
    expect(await guest.listBookmarks()).toHaveLength(1);
  });
});

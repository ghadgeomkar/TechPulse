// Union by storyId. When both sides have the same story we keep the earlier savedAt
// and whichever note exists (the account's wins if both have one).
export function unionBookmarks(accountBookmarks, guestBookmarks) {
  const byStoryId = new Map(accountBookmarks.map((bookmark) => [bookmark.storyId, bookmark]));

  for (const guest of guestBookmarks) {
    const existing = byStoryId.get(guest.storyId);
    if (!existing) {
      byStoryId.set(guest.storyId, guest);
      continue;
    }
    byStoryId.set(guest.storyId, {
      ...existing,
      savedAt: Math.min(existing.savedAt, guest.savedAt),
      note: existing.note || guest.note || '',
    });
  }

  return [...byStoryId.values()].sort((a, b) => b.savedAt - a.savedAt);
}

// Copies guest bookmarks into the account. Guest data is cleared only after the write succeeds,
// so a failed merge loses nothing and can simply be retried (running it twice is harmless).
export async function mergeGuestBookmarks(guestRepo, accountRepo) {
  const guestBookmarks = await guestRepo.listBookmarks();
  if (guestBookmarks.length === 0) return { mergedCount: 0 };

  const accountBookmarks = await accountRepo.listBookmarks();
  const accountById = new Map(accountBookmarks.map((bookmark) => [bookmark.storyId, bookmark]));

  // Only write documents that are new or actually changed.
  const changed = unionBookmarks(accountBookmarks, guestBookmarks).filter((bookmark) => {
    const before = accountById.get(bookmark.storyId);
    return !before || before.savedAt !== bookmark.savedAt || before.note !== bookmark.note;
  });

  if (changed.length > 0) await accountRepo.saveBookmarks(changed);
  await guestRepo.clearBookmarks();
  return { mergedCount: guestBookmarks.length };
}

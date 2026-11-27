import { useCallback } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useBookmarksRepository } from './useBookmarksRepository';
import { queryKeys } from '../../services/queryKeys';
import { useToast } from '../../components/toast/toastContext';

// A bookmark is a snapshot of the story, so the bookmarks page renders without refetching.
// Trade-off: score (and title, rarely) may be stale compared to the live item.
export function toBookmarkSnapshot(story) {
  return {
    storyId: story.id,
    title: story.title,
    url: story.url,
    by: story.by,
    score: story.score,
    time: story.time,
    savedAt: Date.now(),
    note: '',
  };
}

function bookmarksQueryOptions(repo) {
  return {
    // The owner ("guest" or uid) is part of the key, so two users never share cached bookmarks.
    queryKey: queryKeys.bookmarks(repo?.owner),
    queryFn: () => repo.listBookmarks(),
    enabled: Boolean(repo),
    staleTime: 5 * 60 * 1000,
  };
}

export function useBookmarks() {
  const repo = useBookmarksRepository();
  return useQuery(bookmarksQueryOptions(repo));
}

// Stable module-level select: React Query reruns it only when the bookmarks data changes,
// so rows re-render only when the set of bookmarked ids actually changes.
const selectBookmarkIds = (bookmarks) => new Set(bookmarks.map((bookmark) => bookmark.storyId));

export function useBookmarkIds() {
  const repo = useBookmarksRepository();
  const { data } = useQuery({ ...bookmarksQueryOptions(repo), select: selectBookmarkIds });
  return data ?? EMPTY_SET;
}

const EMPTY_SET = new Set();

// Shared optimistic-update plumbing: snapshot, apply locally, roll back on error, resync when done.
function useOptimisticBookmarkMutation(mutationFn, applyLocally, errorMessage) {
  const repo = useBookmarksRepository();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const queryKey = queryKeys.bookmarks(repo?.owner);

  return useMutation({
    mutationFn: (variables) => mutationFn(repo, variables),
    onMutate: async (variables) => {
      // Stop in-flight fetches from overwriting the optimistic value.
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData(queryKey);
      queryClient.setQueryData(queryKey, (current = []) => applyLocally(current, variables));
      return { previous };
    },
    onError: (_error, _variables, context) => {
      queryClient.setQueryData(queryKey, context?.previous);
      showToast({ message: errorMessage, tone: 'error' });
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });
}

export function useAddBookmark() {
  return useOptimisticBookmarkMutation(
    (repo, bookmark) => repo.addBookmark(bookmark),
    (current, bookmark) => [bookmark, ...current.filter((item) => item.storyId !== bookmark.storyId)],
    'Couldn’t save the bookmark.',
  );
}

export function useRemoveBookmark() {
  return useOptimisticBookmarkMutation(
    (repo, storyId) => repo.removeBookmark(storyId),
    (current, storyId) => current.filter((item) => item.storyId !== storyId),
    'Couldn’t remove the bookmark.',
  );
}

export function useUpdateBookmarkNote() {
  return useOptimisticBookmarkMutation(
    (repo, { storyId, note }) => repo.updateBookmarkNote(storyId, note),
    (current, { storyId, note }) => current.map((item) => (item.storyId === storyId ? { ...item, note } : item)),
    'Couldn’t save the note.',
  );
}

// Returns a stable (story, isBookmarked) => void handler, safe to pass to memoized rows.
export function useToggleBookmark() {
  const repo = useBookmarksRepository();
  const { showToast } = useToast();
  const { mutate: addBookmark } = useAddBookmark();
  const { mutate: removeBookmark } = useRemoveBookmark();
  const isReady = Boolean(repo);

  return useCallback(
    (story, isBookmarked) => {
      if (!isReady) {
        showToast({ message: 'Still restoring your session, try again in a second.' });
        return;
      }
      if (isBookmarked) removeBookmark(story.id);
      else addBookmark(toBookmarkSnapshot(story));
    },
    [isReady, addBookmark, removeBookmark, showToast],
  );
}

import { useCallback, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchItemTree } from '../../services/algolia';
import { itemQueryOptions, loadItems } from '../../services/itemQueries';
import { queryKeys } from '../../services/queryKeys';
import { attachReplies } from '../../utils/commentTree';

async function loadFirebaseComments(queryClient, ids) {
  const comments = await loadItems(queryClient, ids);
  return comments.map((comment) => ({ ...comment, children: [], repliesLoaded: false }));
}

async function loadCommentTree(queryClient, id, signal) {
  try {
    const tree = await fetchItemTree(id, { signal });
    return { source: 'algolia', comments: tree?.comments ?? [] };
  } catch (error) {
    if (signal?.aborted) throw error;
    // Algolia is down or rate-limited: fall back to Firebase. Only top-level comments load now;
    // replies are fetched when a thread is expanded, so we don't fire hundreds of requests upfront.
    const story = await queryClient.ensureQueryData(itemQueryOptions(id));
    return { source: 'firebase', comments: await loadFirebaseComments(queryClient, story?.kids ?? []) };
  }
}

export function commentTreeQueryOptions(queryClient, id) {
  return {
    queryKey: queryKeys.commentTree(id),
    queryFn: ({ signal }) => loadCommentTree(queryClient, id, signal),
    staleTime: 2 * 60 * 1000,
    // Refetching on focus would rebuild the thread under the reader and can be a large download.
    refetchOnWindowFocus: false,
  };
}

export function useItem(id) {
  return useQuery(itemQueryOptions(id));
}

export function useCommentTree(id) {
  const queryClient = useQueryClient();
  const query = useQuery(commentTreeQueryOptions(queryClient, id));
  const [loadingIds, setLoadingIds] = useState(() => new Set());

  // Firebase fallback only: fetch a thread's direct replies and splice them into the cached tree.
  const loadReplies = useCallback(
    async (comment) => {
      setLoadingIds((current) => new Set(current).add(comment.id));
      try {
        const replies = await loadFirebaseComments(queryClient, comment.kids);
        queryClient.setQueryData(queryKeys.commentTree(id), (tree) =>
          tree ? { ...tree, comments: attachReplies(tree.comments, comment.id, replies) } : tree,
        );
      } finally {
        setLoadingIds((current) => {
          const next = new Set(current);
          next.delete(comment.id);
          return next;
        });
      }
    },
    [queryClient, id],
  );

  return { ...query, loadReplies, loadingIds };
}

import { keepPreviousData, useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { FEED_PAGE_SIZE, fetchFeedIds } from '../../services/hn';
import { loadItems } from '../../services/itemQueries';
import { queryKeys } from '../../services/queryKeys';

const POLL_INTERVAL = 60 * 1000;

export function feedIdsQueryOptions(feed) {
  return {
    queryKey: queryKeys.feedIds(feed),
    queryFn: ({ signal }) => fetchFeedIds(feed, { signal }),
    staleTime: 2 * 60 * 1000,
  };
}

// The feed is loaded in two stages: the ids list (one request, up to 500 ids), then 30 items per page.
// Each page carries the ids snapshot it was built from, so polling for new ids never reshuffles
// pages the user has already scrolled through.
async function fetchFeedPage(queryClient, feed, { start, ids }) {
  const feedIds =
    ids ?? (await queryClient.ensureQueryData({ ...feedIdsQueryOptions(feed), revalidateIfStale: true }));
  const stories = await loadItems(queryClient, feedIds.slice(start, start + FEED_PAGE_SIZE));
  return { ids: feedIds, start, stories };
}

// Components only need the flat story list and the snapshot ids, not the page structure.
const selectFeed = (data) => ({
  stories: data.pages.flatMap((page) => page.stories),
  snapshotIds: data.pages[0]?.ids ?? [],
});

export function useFeedStories(feed) {
  const queryClient = useQueryClient();

  return useInfiniteQuery({
    queryKey: queryKeys.feedPages(feed),
    queryFn: ({ pageParam }) => fetchFeedPage(queryClient, feed, pageParam),
    initialPageParam: { start: 0, ids: null },
    getNextPageParam: (lastPage) => {
      const start = lastPage.start + FEED_PAGE_SIZE;
      return start < lastPage.ids.length ? { start, ids: lastPage.ids } : undefined;
    },
    // Never refetch the visible list on its own: reordering under the reader causes layout shift.
    // New stories are announced by the banner instead and loaded only when the user asks.
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    // When switching feeds, keep showing the previous list (dimmed) instead of blanking the page.
    placeholderData: keepPreviousData,
    select: selectFeed,
  });
}

const selectTopIds = (ids) => ids.slice(0, FEED_PAGE_SIZE);

// Polls just the active feed's ids list (one small request) to detect new stories.
export function useLatestFeedIds(feed) {
  const isSearchFocused = useSelector((state) => state.ui.isSearchFocused);

  return useQuery({
    ...feedIdsQueryOptions(feed),
    // No polling when nobody is looking, there's no network, or the user is busy searching.
    refetchInterval: () =>
      document.hidden || !navigator.onLine || isSearchFocused ? false : POLL_INTERVAL,
    select: selectTopIds,
  });
}

// Drops every page except the first, then refetches it from the latest ids.
export async function refreshFeed(queryClient, feed) {
  const queryKey = queryKeys.feedPages(feed);
  queryClient.setQueryData(queryKey, (data) =>
    data ? { pages: data.pages.slice(0, 1), pageParams: [{ start: 0, ids: null }] } : data,
  );
  await queryClient.refetchQueries({ queryKey, exact: true });
}

import { fetchItem, limitItemRequest } from './hn';
import { queryKeys } from './queryKeys';

export const ITEM_STALE_TIME = 5 * 60 * 1000;

export function itemQueryOptions(id) {
  return {
    queryKey: queryKeys.item(id),
    queryFn: ({ signal }) => fetchItem(id, { signal }),
    staleTime: ITEM_STALE_TIME,
  };
}

// Loads many items through the shared ['item', id] cache entries, in order, 8 at a time.
// Going through ensureQueryData means: cached items cost no request, in-flight ones are shared,
// and every fetched item is seeded into the cache so the story page opens instantly.
// revalidateIfStale serves cached data at once and refreshes stale entries in the background.
export async function loadItems(queryClient, ids) {
  const results = await Promise.allSettled(
    ids.map((id) =>
      limitItemRequest(() =>
        queryClient.ensureQueryData({ ...itemQueryOptions(id), revalidateIfStale: true }),
      ),
    ),
  );

  const items = results.filter((r) => r.status === 'fulfilled' && r.value).map((r) => r.value);
  // A few failed items just drop out of the page; if every one failed, surface the error.
  if (items.length === 0 && results.some((r) => r.status === 'rejected')) {
    throw results.find((r) => r.status === 'rejected').reason;
  }
  return items;
}

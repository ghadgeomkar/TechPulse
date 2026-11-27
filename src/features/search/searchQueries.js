import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';
import { searchHn } from '../../services/algolia';
import { queryKeys } from '../../services/queryKeys';
import { MIN_QUERY_LENGTH } from './useSearchFilters';

// Algolia pages can overlap when new items are indexed between requests, so hits are de-duplicated.
const selectResults = (data) => {
  const seen = new Set();
  const hits = [];
  for (const page of data.pages) {
    for (const hit of page.hits) {
      if (seen.has(hit.id)) continue;
      seen.add(hit.id);
      hits.push(hit);
    }
  }
  return { hits, totalHits: data.pages[0]?.totalHits ?? 0 };
};

export function useSearchResults(filters) {
  return useInfiniteQuery({
    queryKey: queryKeys.search(filters),
    // The signal cancels the previous request when the query changes mid-flight (fast typing).
    queryFn: ({ pageParam, signal }) => searchHn({ ...filters, page: pageParam }, { signal }),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => (lastPage.page + 1 < lastPage.totalPages ? lastPage.page + 1 : undefined),
    enabled: filters.q.length >= MIN_QUERY_LENGTH,
    staleTime: 5 * 60 * 1000,
    // Old results stay on screen (dimmed) while the new ones load, instead of flashing a spinner.
    placeholderData: keepPreviousData,
    select: selectResults,
  });
}

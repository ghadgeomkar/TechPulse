import { useEffect, useRef, useState } from 'react';
import { useDebounce } from '../hooks/useDebounce';
import { useInfiniteScroll } from '../hooks/useInfiniteScroll';
import { MIN_QUERY_LENGTH, useSearchFilters } from '../features/search/useSearchFilters';
import { useSearchResults } from '../features/search/searchQueries';
import SearchFilters from '../features/search/SearchFilters';
import SearchResultItem from '../features/search/SearchResultItem';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import { pluralize } from '../utils/format';
import './SearchPage.css';

function getSearchErrorMessage(error) {
  if (error?.status === 429) return 'Search is busy, try again in a moment.';
  return error?.message ?? 'Something went wrong.';
}

export default function SearchPage() {
  const { filters, updateFilters, isPending } = useSearchFilters();
  const [input, setInput] = useState(filters.q);

  // If the URL changes from outside (back/forward), pull the new query into the box.
  const [syncedQuery, setSyncedQuery] = useState(filters.q);
  if (filters.q !== syncedQuery) {
    setSyncedQuery(filters.q);
    setInput(filters.q);
  }

  // 400ms debounce: one request per pause in typing instead of one per keystroke.
  const debouncedInput = useDebounce(input.trim(), 400);
  const lastPushedRef = useRef(debouncedInput);
  useEffect(() => {
    if (debouncedInput === lastPushedRef.current) return;
    lastPushedRef.current = debouncedInput;
    // Single characters match almost everything, so we wait for at least 2.
    updateFilters({ q: debouncedInput.length >= MIN_QUERY_LENGTH ? debouncedInput : '' });
  }, [debouncedInput, updateFilters]);

  const results = useSearchResults(filters);
  const { data, error, isError, isLoading, isPlaceholderData, hasNextPage, isFetchingNextPage, fetchNextPage } =
    results;
  const hasQuery = filters.q.length >= MIN_QUERY_LENGTH;

  const sentinelRef = useInfiniteScroll({
    onLoadMore: fetchNextPage,
    enabled: hasQuery && Boolean(hasNextPage) && !isFetchingNextPage && !isPlaceholderData,
  });

  let body;
  if (!hasQuery) {
    body = <EmptyState title="Search Hacker News" message="Type at least 2 characters to search stories and comments." />;
  } else if (isLoading) {
    body = <p className="search-page__status" role="status">Searching…</p>;
  } else if (isError && !data) {
    body = <ErrorState title="Search failed" message={getSearchErrorMessage(error)} onRetry={() => results.refetch()} />;
  } else if (data.hits.length === 0) {
    body = (
      <EmptyState title={`No results for “${filters.q}”`} message="Try different words, a wider time range or fewer filters." />
    );
  } else {
    body = (
      <>
        <p className="search-page__status" role="status">
          {pluralize(data.totalHits, 'result')}
        </p>
        <ol className="search-results" data-stale={isPlaceholderData || isPending || undefined}>
          {data.hits.map((hit) => (
            <li key={hit.id}>
              <SearchResultItem hit={hit} />
            </li>
          ))}
        </ol>
        <div ref={sentinelRef} aria-hidden="true" />
        {isFetchingNextPage && <p className="search-page__status">Loading more…</p>}
        {isError && <p className="search-page__error" role="alert">{getSearchErrorMessage(error)}</p>}
      </>
    );
  }

  return (
    <div className="page search-page">
      <h1 className="page__title">Search</h1>
      <form className="search-page__form" role="search" onSubmit={(event) => event.preventDefault()}>
        <label htmlFor="search-input" className="visually-hidden">
          Search Hacker News
        </label>
        <input
          id="search-input"
          className="field__input search-page__input"
          type="search"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Search stories and comments…"
          autoComplete="off"
          autoFocus
        />
      </form>
      <SearchFilters filters={filters} onChange={updateFilters} />
      {body}
    </div>
  );
}

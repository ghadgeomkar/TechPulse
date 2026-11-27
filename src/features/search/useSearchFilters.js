import { useCallback, useMemo, useTransition } from 'react';
import { useSearchParams } from 'react-router';

export const MIN_QUERY_LENGTH = 2;

export const SEARCH_OPTIONS = {
  type: ['story', 'comment', 'ask', 'show'],
  sort: ['relevance', 'date'],
  range: ['all', 'day', 'week', 'month', 'year'],
  minPoints: [0, 10, 50, 100, 500],
};

const DEFAULTS = { q: '', type: 'story', sort: 'relevance', range: 'all', minPoints: 0 };

function pick(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback;
}

// Filters live in the URL (not Redux/state) so a search can be shared, bookmarked, and survives reload/back.
export function useSearchFilters() {
  const [params, setParams] = useSearchParams();
  // Filter changes re-render a long result list; a transition keeps the old results visible meanwhile.
  const [isPending, startTransition] = useTransition();

  const filters = useMemo(
    () => ({
      q: params.get('q')?.trim() ?? '',
      type: pick(params.get('type'), SEARCH_OPTIONS.type, DEFAULTS.type),
      sort: pick(params.get('sort'), SEARCH_OPTIONS.sort, DEFAULTS.sort),
      range: pick(params.get('range'), SEARCH_OPTIONS.range, DEFAULTS.range),
      minPoints: pick(Number(params.get('minPoints')), SEARCH_OPTIONS.minPoints, DEFAULTS.minPoints),
    }),
    [params],
  );

  const updateFilters = useCallback(
    (patch) => {
      startTransition(() => {
        setParams(
          (current) => {
            const next = new URLSearchParams(current);
            for (const [key, value] of Object.entries(patch)) {
              // Defaults are left out to keep shared URLs short.
              if (value === DEFAULTS[key] || value === '') next.delete(key);
              else next.set(key, String(value));
            }
            return next;
          },
          { replace: true },
        );
      });
    },
    [setParams],
  );

  return { filters, updateFilters, isPending };
}

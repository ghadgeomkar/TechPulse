import { buildUrl, getJson } from './apiClient';
import { normalizeAlgoliaHit, normalizeAlgoliaTree } from './normalizers';

const ALGOLIA_BASE = import.meta.env.VITE_ALGOLIA_BASE || 'https://hn.algolia.com/api/v1/';

export const SEARCH_PAGE_SIZE = 20;

const TYPE_TAGS = { story: 'story', comment: 'comment', ask: 'ask_hn', show: 'show_hn' };

const RANGE_SECONDS = {
  day: 24 * 3600,
  week: 7 * 24 * 3600,
  month: 30 * 24 * 3600,
  year: 365 * 24 * 3600,
};

export async function searchHn({ query, type, sort, range, minPoints, page = 0 }, { signal } = {}) {
  const numericFilters = [];
  if (RANGE_SECONDS[range]) {
    const since = Math.floor(Date.now() / 1000) - RANGE_SECONDS[range];
    numericFilters.push(`created_at_i>${since}`);
  }
  // Comments have no points, so the filter would hide every comment result.
  if (minPoints > 0 && type !== 'comment') numericFilters.push(`points>=${minPoints}`);

  const endpoint = sort === 'date' ? 'search_by_date' : 'search';
  const url = buildUrl(ALGOLIA_BASE, endpoint, {
    query,
    tags: TYPE_TAGS[type] ?? 'story',
    page,
    hitsPerPage: SEARCH_PAGE_SIZE,
    numericFilters: numericFilters.join(','),
  });

  const data = await getJson(url, { signal });
  return {
    hits: data.hits.map(normalizeAlgoliaHit).filter(Boolean),
    page: data.page,
    totalPages: data.nbPages,
    totalHits: data.nbHits,
  };
}

// One request returns the story with its whole nested comment tree (vs. one request per comment on Firebase).
export async function fetchItemTree(id, { signal } = {}) {
  const raw = await getJson(buildUrl(ALGOLIA_BASE, `items/${id}`), { signal });
  return normalizeAlgoliaTree(raw);
}

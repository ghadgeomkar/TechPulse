import { buildUrl, getJson } from './apiClient';
import { normalizeFirebaseItem, normalizeFirebaseUser } from './normalizers';
import { pLimit } from '../utils/pLimit';

const HN_BASE = import.meta.env.VITE_HN_API_BASE || 'https://hacker-news.firebaseio.com/v0/';

export const FEEDS = {
  top: { label: 'Top', endpoint: 'topstories' },
  new: { label: 'New', endpoint: 'newstories' },
  best: { label: 'Best', endpoint: 'beststories' },
  ask: { label: 'Ask', endpoint: 'askstories' },
  show: { label: 'Show', endpoint: 'showstories' },
  jobs: { label: 'Jobs', endpoint: 'jobstories' },
};

export const FEED_PAGE_SIZE = 30;

// The HN API has one request per item, so a page means 30 requests. Capping them at 8 in flight
// keeps us polite to the API and avoids saturating the browser's connection pool.
export const limitItemRequest = pLimit(8);

export function fetchFeedIds(feed, { signal } = {}) {
  return getJson(buildUrl(HN_BASE, `${FEEDS[feed].endpoint}.json`), { signal });
}

// Returns a normalized story/comment, or null for deleted, dead or missing items.
export async function fetchItem(id, { signal } = {}) {
  const raw = await getJson(buildUrl(HN_BASE, `item/${id}.json`), { signal });
  return normalizeFirebaseItem(raw);
}

export async function fetchUser(id, { signal } = {}) {
  const raw = await getJson(buildUrl(HN_BASE, `user/${encodeURIComponent(id)}.json`), { signal });
  return normalizeFirebaseUser(raw);
}

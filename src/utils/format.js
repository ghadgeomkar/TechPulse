const units = [
  ['year', 365 * 24 * 3600],
  ['month', 30 * 24 * 3600],
  ['day', 24 * 3600],
  ['hour', 3600],
  ['minute', 60],
];

const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

// HN timestamps are unix seconds.
export function timeAgo(unixSeconds, now = Date.now()) {
  if (!unixSeconds) return '';
  const diff = Math.round(now / 1000 - unixSeconds);
  for (const [unit, seconds] of units) {
    if (diff >= seconds) return rtf.format(-Math.floor(diff / seconds), unit);
  }
  return 'just now';
}

export function formatDate(unixSeconds) {
  return new Date(unixSeconds * 1000).toLocaleDateString('en', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function getDomain(url) {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
}

export function pluralize(count, word, plural = `${word}s`) {
  return `${count} ${count === 1 ? word : plural}`;
}

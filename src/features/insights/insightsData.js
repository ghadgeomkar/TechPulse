const SCORE_BUCKETS = [
  { label: '0–49', min: 0, max: 49 },
  { label: '50–99', min: 50, max: 99 },
  { label: '100–199', min: 100, max: 199 },
  { label: '200–499', min: 200, max: 499 },
  { label: '500+', min: 500, max: Infinity },
];

export function getTopDomains(stories, limit = 10) {
  const counts = new Map();
  for (const story of stories) {
    if (!story.domain) continue;
    counts.set(story.domain, (counts.get(story.domain) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([domain, count]) => ({ domain, count }))
    .sort((a, b) => b.count - a.count || a.domain.localeCompare(b.domain))
    .slice(0, limit);
}

export function getScoreDistribution(stories) {
  return SCORE_BUCKETS.map(({ label, min, max }) => ({
    label,
    count: stories.filter((story) => story.score >= min && story.score <= max).length,
  }));
}

// Local hour of day each story was posted (0–23), so quiet hours show up as zeros.
export function getStoriesPerHour(stories) {
  const hours = Array.from({ length: 24 }, (_, hour) => ({ hour: `${String(hour).padStart(2, '0')}:00`, count: 0 }));
  for (const story of stories) {
    hours[new Date(story.time * 1000).getHours()].count += 1;
  }
  return hours;
}

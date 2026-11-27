import { useMemo } from 'react';
import { useFeedStories } from '../features/feed/feedQueries';
import { getScoreDistribution, getStoriesPerHour, getTopDomains } from '../features/insights/insightsData';
import { ScoreDistributionChart, StoriesPerHourChart, TopDomainsChart } from '../features/insights/InsightsCharts';
import ChartCard from '../features/insights/ChartCard';
import ErrorState from '../components/ErrorState';
import PageSkeleton from '../components/PageSkeleton';
import { pluralize } from '../utils/format';
import './InsightsPage.css';

// This route is lazy-loaded (see App.jsx): Recharts + d3 are heavy and only this page needs them,
// so they live in their own chunk instead of slowing down the first load of the feed.
export default function InsightsPage() {
  // Same query as the Top feed, so it reuses whatever pages are already cached (no extra requests).
  const { data, isPending, isError, refetch } = useFeedStories('top');
  const stories = data?.stories;

  const insights = useMemo(() => {
    if (!stories) return null;
    return {
      domains: getTopDomains(stories),
      scores: getScoreDistribution(stories),
      hours: getStoriesPerHour(stories),
    };
  }, [stories]);

  if (isPending) return <PageSkeleton />;
  if (isError && !data) {
    return (
      <div className="page">
        <ErrorState title="Couldn’t load the Top feed" onRetry={() => refetch()} />
      </div>
    );
  }

  return (
    <div className="page">
      <h1 className="page__title">Insights</h1>
      <p className="insights__intro">
        Based on the {pluralize(stories.length, 'story', 'stories')} of the Top feed currently loaded. Scroll further in
        the feed to include more.
      </p>
      <div className="insights__grid">
        <ChartCard
          title="Top domains"
          description="Sites with the most stories on the front pages."
          columns={[
            { key: 'domain', label: 'Domain' },
            { key: 'count', label: 'Stories' },
          ]}
          rows={insights.domains}
        >
          <TopDomainsChart data={insights.domains} />
        </ChartCard>
        <ChartCard
          title="Score distribution"
          description="How many stories fall in each points range."
          columns={[
            { key: 'label', label: 'Points' },
            { key: 'count', label: 'Stories' },
          ]}
          rows={insights.scores}
        >
          <ScoreDistributionChart data={insights.scores} />
        </ChartCard>
        <ChartCard
          title="Stories per hour"
          description="Hour of day (your local time) each story was posted."
          columns={[
            { key: 'hour', label: 'Hour' },
            { key: 'count', label: 'Stories' },
          ]}
          rows={insights.hours}
        >
          <StoriesPerHourChart data={insights.hours} />
        </ChartCard>
      </div>
    </div>
  );
}

import { useCallback, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { useQueryClient } from '@tanstack/react-query';
import { FEEDS } from '../services/hn';
import { refreshFeed, useFeedStories, useLatestFeedIds } from '../features/feed/feedQueries';
import { useFeedScrollRestoration, getSavedScroll } from '../features/feed/useFeedScrollRestoration';
import { usePrefetchStory } from '../features/feed/usePrefetchStory';
import { useBookmarkIds, useToggleBookmark } from '../features/bookmarks/bookmarkQueries';
import { markRead, selectReadIds } from '../features/history/readHistorySlice';
import { useHotkeys } from '../hooks/useHotkeys';
import FeedTabs from '../features/feed/FeedTabs';
import FeedStatusBar from '../features/feed/FeedStatusBar';
import VirtualFeedList from '../features/feed/VirtualFeedList';
import StoryRowSkeleton from '../features/feed/StoryRowSkeleton';
import KeyboardHelpModal from '../features/feed/KeyboardHelpModal';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import StaleDataNotice from '../components/StaleDataNotice';
import NotFoundPage from './NotFoundPage';

const NO_STORIES = [];
const ROW_HEIGHT = { comfortable: 76, compact: 56 };

export default function FeedPage() {
  const { feed = 'top' } = useParams();
  if (!FEEDS[feed]) return <NotFoundPage />;
  // Not keyed by feed on purpose: the same instance lets the previous feed stay visible while the next loads.
  return <FeedView feed={feed} />;
}

function FeedView({ feed }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const feedQuery = useFeedStories(feed);
  const { data, isPending, isError, isPlaceholderData, isRefetchError } = feedQuery;
  const stories = data?.stories ?? NO_STORIES;
  const isShowingThisFeed = Boolean(data) && !isPlaceholderData;

  const { data: latestTopIds } = useLatestFeedIds(feed);
  const snapshotIds = data?.snapshotIds;
  const newCount = useMemo(() => {
    if (!latestTopIds || !snapshotIds || isPlaceholderData) return 0;
    const seen = new Set(snapshotIds);
    return latestTopIds.filter((id) => !seen.has(id)).length;
  }, [latestTopIds, snapshotIds, isPlaceholderData]);

  const readIds = useSelector(selectReadIds);
  const { openLinksInNewTab, density } = useSelector((state) => state.ui);
  const bookmarkIds = useBookmarkIds();
  const toggleBookmark = useToggleBookmark();
  const { schedulePrefetch, cancelPrefetch } = usePrefetchStory();

  useFeedScrollRestoration(feed, isShowingThisFeed);
  // Read once on mount: the virtualizer starts at the saved offset, so it renders the right rows immediately.
  const [initialOffset] = useState(() => getSavedScroll(feed));

  // Selection is tied to a feed, so switching feeds resets it without an effect.
  const [selection, setSelection] = useState({ feed, index: -1 });
  const selectedIndex = selection.feed === feed ? selection.index : -1;
  const [isHelpOpen, setHelpOpen] = useState(false);
  const [isRefreshing, setRefreshing] = useState(false);

  const handleOpen = useCallback((id) => dispatch(markRead(id)), [dispatch]);

  // One memoized object so VirtualFeedList passes the same handler references to every memoized row.
  const rowHandlers = useMemo(
    () => ({
      onOpen: handleOpen,
      onToggleBookmark: toggleBookmark,
      onPrefetch: schedulePrefetch,
      onPrefetchCancel: cancelPrefetch,
    }),
    [handleOpen, toggleBookmark, schedulePrefetch, cancelPrefetch],
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshFeed(queryClient, feed);
      window.scrollTo(0, 0);
    } finally {
      setRefreshing(false);
    }
  };

  const moveSelection = (step) => {
    if (stories.length === 0) return;
    const next = Math.min(Math.max(selectedIndex + step, 0), stories.length - 1);
    setSelection({ feed, index: next });
  };

  const selectedStory = stories[selectedIndex];

  useHotkeys(
    {
      j: () => moveSelection(1),
      k: () => moveSelection(-1),
      o: () => {
        if (!selectedStory) return;
        handleOpen(selectedStory.id);
        if (!selectedStory.url) navigate(`/item/${selectedStory.id}`);
        else if (openLinksInNewTab) window.open(selectedStory.url, '_blank', 'noopener,noreferrer');
        else window.location.assign(selectedStory.url);
      },
      c: () => {
        if (!selectedStory) return;
        handleOpen(selectedStory.id);
        navigate(`/item/${selectedStory.id}`);
      },
      b: () => selectedStory && toggleBookmark(selectedStory, bookmarkIds.has(selectedStory.id)),
      '?': () => setHelpOpen(true),
    },
    !isHelpOpen,
  );

  let content;
  if (isPending) {
    content = <StoryRowSkeleton count={10} />;
  } else if (isError && !data) {
    content = (
      <ErrorState
        title="Couldn’t load stories"
        message={feedQuery.error?.message}
        onRetry={() => feedQuery.refetch()}
      />
    );
  } else if (stories.length === 0) {
    content = <EmptyState title="No stories here right now" message="Check back in a few minutes." />;
  } else {
    content = (
      <VirtualFeedList
        stories={stories}
        readIds={readIds}
        bookmarkIds={bookmarkIds}
        selectedIndex={selectedIndex}
        openInNewTab={openLinksInNewTab}
        estimatedRowHeight={ROW_HEIGHT[density]}
        initialOffset={initialOffset}
        hasNextPage={feedQuery.hasNextPage}
        isFetchingNextPage={feedQuery.isFetchingNextPage}
        fetchNextPage={feedQuery.fetchNextPage}
        isStale={isPlaceholderData}
        rowHandlers={rowHandlers}
      />
    );
  }

  return (
    <div className="page">
      <h1 className="visually-hidden">{FEEDS[feed].label} stories</h1>
      <FeedTabs />
      <FeedStatusBar
        label={FEEDS[feed].label}
        newCount={newCount}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
        isSwitching={isPlaceholderData}
      />
      {isRefetchError && <StaleDataNotice onRetry={handleRefresh} isRetrying={isRefreshing} />}
      {content}
      <p className="visually-hidden">Press question mark for keyboard shortcuts.</p>
      {isHelpOpen && <KeyboardHelpModal onClose={() => setHelpOpen(false)} />}
    </div>
  );
}

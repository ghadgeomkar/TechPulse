import { useEffect, useState } from 'react';
import { useWindowVirtualizer } from '@tanstack/react-virtual';
import StoryRow from './StoryRow';
import StoryRowSkeleton from './StoryRowSkeleton';
import './VirtualFeedList.css';

// Start loading the next page when the user is this many rows from the end.
const PREFETCH_THRESHOLD = 8;

// Virtualized because a feed can grow to 500 rows: only ~20 visible rows (plus overscan) are in the DOM,
// which keeps scrolling smooth and memory flat no matter how far the user scrolls.
export default function VirtualFeedList({
  stories,
  readIds,
  bookmarkIds,
  selectedIndex,
  openInNewTab,
  estimatedRowHeight,
  initialOffset,
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
  isStale,
  rowHandlers,
}) {
  // Callback ref + state: the list's distance from the top of the page is the virtualizer's scrollMargin.
  const [listElement, setListElement] = useState(null);
  const scrollMargin = listElement?.offsetTop ?? 0;

  const virtualizer = useWindowVirtualizer({
    count: stories.length,
    estimateSize: () => estimatedRowHeight,
    overscan: 6,
    scrollMargin,
    initialOffset,
    getItemKey: (index) => stories[index].id,
  });

  const virtualRows = virtualizer.getVirtualItems();
  const lastVisibleIndex = virtualRows.at(-1)?.index ?? -1;

  // Infinite scroll driven by the virtualizer itself: no extra scroll listener or sentinel element.
  useEffect(() => {
    if (lastVisibleIndex < 0 || !hasNextPage || isFetchingNextPage) return;
    if (lastVisibleIndex >= stories.length - PREFETCH_THRESHOLD) fetchNextPage();
  }, [lastVisibleIndex, stories.length, hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Keyboard navigation (j/k) moves selection; keep the selected row in view.
  useEffect(() => {
    if (selectedIndex >= 0) virtualizer.scrollToIndex(selectedIndex, { align: 'auto' });
  }, [selectedIndex, virtualizer]);

  return (
    <>
      <ol
        ref={setListElement}
        className="feed-list"
        aria-busy={isStale || undefined}
        data-stale={isStale || undefined}
        style={{ height: virtualizer.getTotalSize() }}
      >
        {virtualRows.map((virtualRow) => {
          const story = stories[virtualRow.index];
          return (
            <li
              key={virtualRow.key}
              data-index={virtualRow.index}
              // measureElement records the real height, so wrapped titles don't overlap the next row.
              ref={virtualizer.measureElement}
              className="feed-list__item"
              style={{ transform: `translateY(${virtualRow.start - scrollMargin}px)` }}
            >
              <StoryRow
                story={story}
                rank={virtualRow.index + 1}
                isRead={readIds.has(story.id)}
                isBookmarked={bookmarkIds.has(story.id)}
                isSelected={virtualRow.index === selectedIndex}
                openInNewTab={openInNewTab}
                {...rowHandlers}
              />
            </li>
          );
        })}
      </ol>
      {isFetchingNextPage && <StoryRowSkeleton count={3} />}
      {!hasNextPage && stories.length > 0 && <p className="feed-list__end">You’ve reached the end.</p>}
    </>
  );
}

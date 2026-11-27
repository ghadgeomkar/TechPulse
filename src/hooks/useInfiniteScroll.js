import { useCallback, useEffect, useRef } from 'react';

// Returns a callback ref for a sentinel element placed after the list. When it comes within
// `rootMargin` of the viewport we load more. IntersectionObserver avoids scroll listeners entirely.
export function useInfiniteScroll({ onLoadMore, enabled, rootMargin = '600px' }) {
  const observerRef = useRef(null);
  const onLoadMoreRef = useRef(onLoadMore);

  useEffect(() => {
    onLoadMoreRef.current = onLoadMore;
  });

  const sentinelRef = useCallback(
    (node) => {
      observerRef.current?.disconnect();
      if (!node || !enabled) return;
      observerRef.current = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) onLoadMoreRef.current();
        },
        { rootMargin },
      );
      observerRef.current.observe(node);
    },
    [enabled, rootMargin],
  );

  useEffect(() => () => observerRef.current?.disconnect(), []);

  return sentinelRef;
}

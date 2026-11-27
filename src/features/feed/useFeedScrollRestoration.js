import { useEffect, useLayoutEffect, useRef } from 'react';
import { readSession, writeSession } from '../../utils/storage';

const storageKey = (feed) => `hnr:scroll:${feed}`;

export const getSavedScroll = (feed) => Number(readSession(storageKey(feed))) || 0;

// Remembers the scroll offset per feed in sessionStorage, so "back" from a story lands where the user was.
// The cached feed pages are still in React Query, so the list is fully rendered on the first frame.
export function useFeedScrollRestoration(feed, isReady) {
  // Tracked continuously in a ref: by the time the route unmounts, the new page may already
  // have changed the document height and window.scrollY could be clamped.
  const scrollYRef = useRef(0);
  const restoredFeedRef = useRef(null);

  useEffect(() => {
    const onScroll = () => {
      scrollYRef.current = window.scrollY;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Save on route leave and when switching feeds.
  useEffect(() => () => writeSession(storageKey(feed), scrollYRef.current), [feed]);

  // Restore once per feed, before paint, as soon as that feed's real data is on screen.
  useLayoutEffect(() => {
    if (!isReady || restoredFeedRef.current === feed) return;
    restoredFeedRef.current = feed;
    const saved = getSavedScroll(feed);
    window.scrollTo(0, saved);
    scrollYRef.current = saved;
  }, [feed, isReady]);
}

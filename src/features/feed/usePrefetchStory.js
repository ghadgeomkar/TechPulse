import { useCallback, useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { itemQueryOptions } from '../../services/itemQueries';
import { commentTreeQueryOptions } from '../story/storyQueries';

const HOVER_DELAY = 300;

const whenIdle = (callback) =>
  'requestIdleCallback' in window ? window.requestIdleCallback(callback, { timeout: 2000 }) : setTimeout(callback, 50);

// Hovering or focusing a row for 300ms is a strong hint the user will open it, so we fetch the
// story and its comment tree in idle time. Quick mouse passes over the list don't trigger anything.
export function usePrefetchStory() {
  const queryClient = useQueryClient();
  const timerRef = useRef(null);

  const cancelPrefetch = useCallback(() => clearTimeout(timerRef.current), []);

  const schedulePrefetch = useCallback(
    (id) => {
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        whenIdle(() => {
          queryClient.prefetchQuery(itemQueryOptions(id));
          queryClient.prefetchQuery(commentTreeQueryOptions(queryClient, id));
        });
      }, HOVER_DELAY);
    },
    [queryClient],
  );

  useEffect(() => cancelPrefetch, [cancelPrefetch]);

  return { schedulePrefetch, cancelPrefetch };
}

import { QueryClient } from '@tanstack/react-query';
import { retryDelay, shouldRetry } from '../services/apiClient';

export const ONE_DAY = 24 * 60 * 60 * 1000;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // HN data changes slowly; a minute of freshness avoids refetching on every mount.
      staleTime: 60 * 1000,
      gcTime: 10 * 60 * 1000,
      retry: shouldRetry,
      retryDelay,
      refetchOnWindowFocus: true,
    },
    mutations: {
      retry: false,
    },
  },
});

// Persisted queries must stay in memory at least as long as the persister keeps them (24h),
// otherwise restored entries would be garbage-collected right after a reload.
queryClient.setQueryDefaults(['feed-ids'], { gcTime: ONE_DAY });
queryClient.setQueryDefaults(['item'], { gcTime: ONE_DAY });

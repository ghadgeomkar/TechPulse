import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchUser } from '../../services/hn';
import { loadItems } from '../../services/itemQueries';
import { queryKeys } from '../../services/queryKeys';

export const SUBMISSIONS_PAGE_SIZE = 30;

export function useUser(id) {
  return useQuery({
    queryKey: queryKeys.user(id),
    queryFn: ({ signal }) => fetchUser(id, { signal }),
    staleTime: 5 * 60 * 1000,
  });
}

const selectSubmissions = (data) => data.pages.flat();

// "submitted" is a list of ids (stories and comments, newest first); items load 30 at a time
// through the shared item cache, so anything already seen in a feed costs nothing.
export function useUserSubmissions(user) {
  const queryClient = useQueryClient();
  const submittedIds = user?.submitted ?? [];

  return useInfiniteQuery({
    queryKey: queryKeys.userSubmissions(user?.id),
    queryFn: ({ pageParam }) =>
      loadItems(queryClient, submittedIds.slice(pageParam, pageParam + SUBMISSIONS_PAGE_SIZE)),
    initialPageParam: 0,
    getNextPageParam: (_lastPage, _allPages, lastPageParam) => {
      const next = lastPageParam + SUBMISSIONS_PAGE_SIZE;
      return next < submittedIds.length ? next : undefined;
    },
    enabled: Boolean(user),
    select: selectSubmissions,
  });
}

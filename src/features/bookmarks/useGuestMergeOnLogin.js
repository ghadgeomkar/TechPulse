import { useCallback, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { useQueryClient } from '@tanstack/react-query';
import { selectAuth } from '../auth/authSlice';
import { guestRepository } from '../../services/userData/guestRepository';
import { createFirestoreRepository } from '../../services/userData/firestoreRepository';
import { mergeGuestBookmarks } from '../../services/userData/mergeBookmarks';
import { queryKeys } from '../../services/queryKeys';
import { useToast } from '../../components/toast/toastContext';
import { pluralize } from '../../utils/format';

// Firestore never rejects a write it can't deliver (e.g. database missing or unreachable): it queues it
// and waits. Without a timeout the merge would hang silently with no toast at all.
const MERGE_TIMEOUT_MS = 15 * 1000;

function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`Guest bookmark merge timed out after ${ms / 1000}s`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

// When someone logs in, any bookmarks they saved as a guest are copied into their account.
export function useGuestMergeOnLogin() {
  const { status, user } = useSelector(selectAuth);
  const uid = status === 'authenticated' ? user?.uid : null;
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const mergedForUidRef = useRef(null);

  const runMerge = useCallback(
    (targetUid) => {
      const attempt = async () => {
        try {
          const { mergedCount } = await withTimeout(
            mergeGuestBookmarks(guestRepository, createFirestoreRepository(targetUid)),
            MERGE_TIMEOUT_MS,
          );
          if (mergedCount === 0) return;
          queryClient.setQueryData(queryKeys.bookmarks('guest'), []);
          queryClient.invalidateQueries({ queryKey: queryKeys.bookmarks(targetUid) });
          showToast({ message: `Moved ${pluralize(mergedCount, 'bookmark')} to your account.`, tone: 'success' });
        } catch (error) {
          // Keep the real cause visible; the toast alone hides it.
          console.error('Guest bookmark merge failed:', error);
          // Guest data is untouched on failure, so retrying is safe.
          showToast({
            message: 'Couldn’t move your guest bookmarks. They’re still saved in this browser.',
            tone: 'error',
            action: { label: 'Retry', onClick: attempt },
          });
        }
      };
      return attempt();
    },
    [queryClient, showToast],
  );

  useEffect(() => {
    // Once per signed-in user per page load (StrictMode runs effects twice in development).
    if (!uid || mergedForUidRef.current === uid) return;
    mergedForUidRef.current = uid;
    runMerge(uid);
  }, [uid, runMerge]);
}

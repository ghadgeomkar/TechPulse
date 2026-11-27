import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { selectAuth } from '../auth/authSlice';
import { guestRepository } from '../../services/userData/guestRepository';
import { createFirestoreRepository } from '../../services/userData/firestoreRepository';

// Picks the storage backend from auth status. While a previous session is still being restored
// ("loading") there's no repository yet, so we never show or write the wrong user's bookmarks.
export function useBookmarksRepository() {
  const { status, user } = useSelector(selectAuth);
  const uid = user?.uid;

  return useMemo(() => {
    if (status === 'authenticated' && uid) return createFirestoreRepository(uid);
    if (status === 'guest') return guestRepository;
    return null;
  }, [status, uid]);
}

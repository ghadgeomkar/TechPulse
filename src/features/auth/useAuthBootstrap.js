import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { authChanged, selectAuthStatus } from './authSlice';
import { watchAuthState } from './authApi';

// Only runs for browsers that had a signed-in user before (status starts as "loading").
// Rendering never waits on this: the feed shows immediately and only bookmark queries wait.
export function useAuthBootstrap() {
  const dispatch = useDispatch();
  const status = useSelector(selectAuthStatus);
  const shouldRestore = status === 'loading';

  useEffect(() => {
    if (!shouldRestore) return;
    watchAuthState((user) => dispatch(authChanged(user))).catch(() => {
      // Firebase couldn't load (offline, blocked): carry on as a guest rather than hanging.
      dispatch(authChanged(null));
    });
  }, [shouldRestore, dispatch]);
}

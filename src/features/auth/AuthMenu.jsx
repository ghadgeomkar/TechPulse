import { useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { useQueryClient } from '@tanstack/react-query';
import Popover from '../../components/Popover';
import { useToast } from '../../components/toast/toastContext';
import { logOut, selectAuth } from './authSlice';
import { queryKeys } from '../../services/queryKeys';
import './AuthMenu.css';

function Avatar({ user }) {
  const [imageFailed, setImageFailed] = useState(false);
  const initial = (user.displayName || user.email || '?')[0].toUpperCase();
  if (user.photoURL && !imageFailed) {
    return (
      <img
        className="avatar"
        src={user.photoURL}
        alt=""
        width="32"
        height="32"
        // Google profile photos refuse requests that carry a referrer.
        referrerPolicy="no-referrer"
        onError={() => setImageFailed(true)}
      />
    );
  }
  return (
    <span className="avatar avatar--letter" aria-hidden="true">
      {initial}
    </span>
  );
}

export default function AuthMenu() {
  const dispatch = useDispatch();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const { status, user } = useSelector(selectAuth);
  const [isOpen, setOpen] = useState(false);
  const buttonRef = useRef(null);

  // Reserve the same width while a session is being restored so the header doesn't jump.
  if (status === 'loading') return <span className="auth-menu__placeholder" aria-hidden="true" />;

  if (status === 'guest') {
    const from = location.pathname + location.search;
    return (
      <div className="auth-menu">
        <span className="auth-menu__badge">Guest</span>
        <Link className="button button--small" to="/login" state={{ from }}>
          Log in
        </Link>
        <Link className="button button--small button--primary auth-menu__signup" to="/signup" state={{ from }}>
          Sign up
        </Link>
      </div>
    );
  }

  const handleLogOut = async () => {
    setOpen(false);
    const result = await dispatch(logOut());
    if (logOut.rejected.match(result)) {
      showToast({ message: result.payload ?? 'Couldn’t log out.', tone: 'error' });
      return;
    }
    // Drop the account's cached bookmarks so nothing of theirs lingers in memory after logout.
    queryClient.removeQueries({ queryKey: queryKeys.bookmarks(user.uid) });
    showToast({ message: 'Logged out. You’re browsing as a guest.' });
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="auth-menu__trigger"
        aria-label="Account menu"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => setOpen((open) => !open)}
      >
        <Avatar user={user} />
      </button>
      {isOpen && (
        <Popover anchorRef={buttonRef} label="Account" onClose={() => setOpen(false)}>
          <div className="auth-menu__panel">
            <p className="auth-menu__name">{user.displayName || 'Signed in'}</p>
            {user.email && <p className="auth-menu__email">{user.email}</p>}
            <Link className="button button--small" to="/bookmarks" onClick={() => setOpen(false)}>
              My bookmarks
            </Link>
            <button type="button" className="button button--small" onClick={handleLogOut}>
              Log out
            </button>
          </div>
        </Popover>
      )}
    </>
  );
}

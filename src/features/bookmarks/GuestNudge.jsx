import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { readJson, writeJson } from '../../utils/storage';

const DISMISS_KEY = 'hnr:guest:nudge-dismissed';

export default function GuestNudge() {
  const location = useLocation();
  const [dismissed, setDismissed] = useState(() => readJson(DISMISS_KEY) === true);
  if (dismissed) return null;

  const dismiss = () => {
    writeJson(DISMISS_KEY, true);
    setDismissed(true);
  };

  return (
    <aside className="guest-nudge" aria-label="Guest mode">
      <p>
        Bookmarks are saved only in this browser.{' '}
        <Link to="/login" state={{ from: location.pathname }}>
          Log in
        </Link>{' '}
        to keep them across devices.
      </p>
      <button type="button" className="button button--ghost button--small" onClick={dismiss} aria-label="Dismiss">
        ✕
      </button>
    </aside>
  );
}

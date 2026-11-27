import './StateViews.css';

// Shown when a background refetch failed but we still have cached data to display.
export default function StaleDataNotice({ onRetry, isRetrying }) {
  return (
    <div className="stale-notice" role="status">
      <span>Couldn’t refresh, showing saved data.</span>
      <button type="button" className="button button--small" onClick={onRetry} disabled={isRetrying}>
        {isRetrying ? 'Retrying…' : 'Retry'}
      </button>
    </div>
  );
}

import { pluralize } from '../../utils/format';
import './FeedStatusBar.css';

// A fixed-height slot above the list: it shows either the feed name or the "new stories" banner,
// so the banner appearing never pushes the list down.
export default function FeedStatusBar({ label, newCount, onRefresh, isRefreshing, isSwitching }) {
  return (
    <div className="feed-status" aria-live="polite">
      {newCount > 0 ? (
        <button type="button" className="feed-status__banner" onClick={onRefresh} disabled={isRefreshing}>
          {isRefreshing ? 'Loading new stories…' : `${pluralize(newCount, 'new story', 'new stories')} - click to refresh`}
        </button>
      ) : (
        <span className="feed-status__label">
          {label} stories{isSwitching && <span className="feed-status__pending"> · loading…</span>}
        </span>
      )}
    </div>
  );
}

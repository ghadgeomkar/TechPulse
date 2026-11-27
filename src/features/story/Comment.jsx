import { memo } from 'react';
import { Link } from 'react-router';
import SafeHtml from '../../components/SafeHtml';
import { getReplyCount } from '../../utils/commentTree';
import { pluralize, timeAgo } from '../../utils/format';

// memo: long threads have thousands of comments; toggling one thread re-renders only the rows that changed.
function Comment({ entry, collapsed, isLoadingReplies, onToggle }) {
  const { comment, depth } = entry;
  const replyCount = getReplyCount(entry);
  const replyLabel = pluralize(replyCount, 'reply', 'replies');

  return (
    <article className="comment" style={{ '--depth': depth }}>
      <header className="comment__header">
        {comment.deleted ? (
          <span className="comment__author">[deleted]</span>
        ) : (
          <Link className="comment__author" to={`/user/${comment.by}`}>
            {comment.by}
          </Link>
        )}
        <time dateTime={new Date(comment.time * 1000).toISOString()}>{timeAgo(comment.time)}</time>
      </header>

      {!comment.deleted && <SafeHtml className="comment__text prose" html={comment.text} />}

      {replyCount > 0 && (
        <button
          type="button"
          className="comment__toggle"
          aria-expanded={!collapsed}
          onClick={() => onToggle(entry)}
          disabled={isLoadingReplies}
        >
          {isLoadingReplies ? 'Loading replies…' : collapsed ? `Show ${replyLabel}` : `Hide ${replyLabel}`}
        </button>
      )}
    </article>
  );
}

export default memo(Comment);

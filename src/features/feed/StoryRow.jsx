import { memo } from 'react';
import { Link } from 'react-router';
import Favicon from '../../components/Favicon';
import BookmarkButton from '../../components/BookmarkButton';
import { pluralize, timeAgo } from '../../utils/format';
import './StoryRow.css';

// memo: a feed can hold hundreds of rows; with stable props (ids, booleans, useCallback handlers)
// only the rows whose read/bookmark/selected state changed re-render.
function StoryRow({
  story,
  rank,
  isRead = false,
  isBookmarked = false,
  isSelected = false,
  openInNewTab = true,
  onToggleBookmark,
  onOpen,
  onPrefetch,
  onPrefetchCancel,
}) {
  const commentsPath = `/item/${story.id}`;
  const handleOpen = () => onOpen?.(story.id);
  const prefetch = () => onPrefetch?.(story.id);

  const className = ['story-row', isRead && 'story-row--read', isSelected && 'story-row--selected']
    .filter(Boolean)
    .join(' ');

  return (
    <article
      className={className}
      aria-current={isSelected || undefined}
      onMouseEnter={prefetch}
      onMouseLeave={onPrefetchCancel}
      onFocus={prefetch}
      onBlur={onPrefetchCancel}
    >
      {rank != null && <span className="story-row__rank">{rank}.</span>}
      <Favicon domain={story.domain ?? 'news.ycombinator.com'} />
      <div className="story-row__body">
        <h2 className="story-row__title">
          {story.url ? (
            <a
              href={story.url}
              target={openInNewTab ? '_blank' : undefined}
              rel="noopener noreferrer"
              onClick={handleOpen}
            >
              {story.title}
            </a>
          ) : (
            <Link to={commentsPath} onClick={handleOpen}>
              {story.title}
            </Link>
          )}
          {story.domain && <span className="story-row__domain">({story.domain})</span>}
        </h2>
        <p className="story-row__meta">
          {story.type !== 'job' && <span>{pluralize(story.score, 'point')}</span>}
          {story.by && (
            <span>
              by <Link to={`/user/${story.by}`}>{story.by}</Link>
            </span>
          )}
          <time dateTime={new Date(story.time * 1000).toISOString()}>{timeAgo(story.time)}</time>
          {story.type !== 'job' && (
            <Link to={commentsPath} onClick={handleOpen}>
              {story.commentCount ? pluralize(story.commentCount, 'comment') : 'discuss'}
            </Link>
          )}
        </p>
      </div>
      {onToggleBookmark && (
        <BookmarkButton
          isBookmarked={isBookmarked}
          title={story.title}
          onClick={() => onToggleBookmark(story, isBookmarked)}
        />
      )}
    </article>
  );
}

export default memo(StoryRow);

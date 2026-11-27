import { Link } from 'react-router';
import { useSelector } from 'react-redux';
import Favicon from '../../components/Favicon';
import BookmarkButton from '../../components/BookmarkButton';
import SafeHtml from '../../components/SafeHtml';
import { useBookmarkIds, useToggleBookmark } from '../bookmarks/bookmarkQueries';
import { pluralize, timeAgo } from '../../utils/format';
import './StoryHeader.css';

export default function StoryHeader({ story }) {
  const openInNewTab = useSelector((state) => state.ui.openLinksInNewTab);
  const bookmarkIds = useBookmarkIds();
  const toggleBookmark = useToggleBookmark();
  const isBookmarked = bookmarkIds.has(story.id);

  return (
    <header className="story-header">
      <div className="story-header__top">
        <h1 className="story-header__title">
          {story.url ? (
            <a href={story.url} target={openInNewTab ? '_blank' : undefined} rel="noopener noreferrer">
              {story.title}
            </a>
          ) : (
            story.title
          )}
        </h1>
        <BookmarkButton
          isBookmarked={isBookmarked}
          title={story.title}
          onClick={() => toggleBookmark(story, isBookmarked)}
        />
      </div>
      {story.domain && (
        <p className="story-header__domain">
          <Favicon domain={story.domain} /> {story.domain}
        </p>
      )}
      <p className="story-header__meta">
        {story.type !== 'job' && <span>{pluralize(story.score, 'point')}</span>}
        {story.by && (
          <span>
            by <Link to={`/user/${story.by}`}>{story.by}</Link>
          </span>
        )}
        <time dateTime={new Date(story.time * 1000).toISOString()}>{timeAgo(story.time)}</time>
        {story.type !== 'job' && <span>{pluralize(story.commentCount, 'comment')}</span>}
      </p>
      {story.text && <SafeHtml className="story-header__text prose" html={story.text} />}
    </header>
  );
}

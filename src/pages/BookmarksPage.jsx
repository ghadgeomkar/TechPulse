import { useState } from 'react';
import { Link } from 'react-router';
import { useSelector } from 'react-redux';
import { useBookmarks, useRemoveBookmark, useUpdateBookmarkNote } from '../features/bookmarks/bookmarkQueries';
import { selectAuthStatus } from '../features/auth/authSlice';
import BookmarkNoteModal from '../features/bookmarks/BookmarkNoteModal';
import GuestNudge from '../features/bookmarks/GuestNudge';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import StaleDataNotice from '../components/StaleDataNotice';
import StoryRowSkeleton from '../features/feed/StoryRowSkeleton';
import { getDomain, pluralize, timeAgo } from '../utils/format';
import './BookmarksPage.css';

export default function BookmarksPage() {
  const status = useSelector(selectAuthStatus);
  const { data: bookmarks, isPending, isError, isRefetchError, refetch, isFetching } = useBookmarks();
  const { mutate: removeBookmark } = useRemoveBookmark();
  const { mutate: updateNote } = useUpdateBookmarkNote();
  const [editing, setEditing] = useState(null);

  let content;
  if (isPending) {
    content = <StoryRowSkeleton count={4} />;
  } else if (isError && !bookmarks) {
    content = <ErrorState title="Couldn’t load bookmarks" onRetry={() => refetch()} />;
  } else if (bookmarks.length === 0) {
    content = (
      <EmptyState title="No bookmarks yet" message="Tap the bookmark icon on any story (or press b) to save it here.">
        <Link className="button" to="/">
          Browse top stories
        </Link>
      </EmptyState>
    );
  } else {
    content = (
      <ul className="bookmark-list">
        {bookmarks.map((bookmark) => {
          const domain = getDomain(bookmark.url);
          return (
            <li key={bookmark.storyId} className="bookmark-item">
              <div className="bookmark-item__body">
                <h2 className="bookmark-item__title">
                  <Link to={`/item/${bookmark.storyId}`}>{bookmark.title}</Link>
                  {domain && <span className="bookmark-item__domain">({domain})</span>}
                </h2>
                <p className="bookmark-item__meta">
                  {/* Snapshot taken when saved, so the score may be out of date. */}
                  {pluralize(bookmark.score, 'point')} · by {bookmark.by} · saved {timeAgo(bookmark.savedAt / 1000)}
                </p>
                {bookmark.note && <p className="bookmark-item__note">{bookmark.note}</p>}
              </div>
              <div className="bookmark-item__actions">
                <button type="button" className="button button--small" onClick={() => setEditing(bookmark)}>
                  {bookmark.note ? 'Edit note' : 'Add note'}
                </button>
                <button
                  type="button"
                  className="button button--small"
                  onClick={() => removeBookmark(bookmark.storyId)}
                  aria-label={`Remove bookmark: ${bookmark.title}`}
                >
                  Remove
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <div className="page">
      <h1 className="page__title">Bookmarks</h1>
      {status === 'guest' && <GuestNudge />}
      {isRefetchError && <StaleDataNotice onRetry={() => refetch()} isRetrying={isFetching} />}
      {content}
      {editing && (
        <BookmarkNoteModal
          bookmark={editing}
          onSave={(note) => updateNote({ storyId: editing.storyId, note })}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

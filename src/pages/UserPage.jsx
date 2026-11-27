import { useCallback } from 'react';
import { Link, useParams } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { useUser, useUserSubmissions } from '../features/user/userQueries';
import { useBookmarkIds, useToggleBookmark } from '../features/bookmarks/bookmarkQueries';
import { markRead, selectReadIds } from '../features/history/readHistorySlice';
import StoryRow from '../features/feed/StoryRow';
import StoryRowSkeleton from '../features/feed/StoryRowSkeleton';
import SafeHtml from '../components/SafeHtml';
import PageSkeleton from '../components/PageSkeleton';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import StaleDataNotice from '../components/StaleDataNotice';
import { formatDate, timeAgo } from '../utils/format';
import './UserPage.css';

export default function UserPage() {
  const { id } = useParams();
  const userQuery = useUser(id);
  const user = userQuery.data;

  if (userQuery.isPending) return <PageSkeleton />;
  if (userQuery.isError && !user) {
    return (
      <div className="page">
        <ErrorState title="Couldn’t load this user" message={userQuery.error?.message} onRetry={() => userQuery.refetch()} />
      </div>
    );
  }
  if (!user) {
    return (
      <div className="page">
        <EmptyState title={`No user called “${id}”`} />
      </div>
    );
  }

  return (
    <div className="page">
      {userQuery.isRefetchError && <StaleDataNotice onRetry={() => userQuery.refetch()} isRetrying={userQuery.isFetching} />}
      <section className="user-card" aria-labelledby="user-name">
        <h1 id="user-name" className="user-card__name">
          {user.id}
        </h1>
        <dl className="user-card__stats">
          <div>
            <dt>Karma</dt>
            <dd>{user.karma.toLocaleString()}</dd>
          </div>
          <div>
            <dt>Joined</dt>
            <dd>{formatDate(user.created)}</dd>
          </div>
        </dl>
        {user.about && <SafeHtml className="user-card__about prose" html={user.about} />}
      </section>
      <Submissions user={user} />
    </div>
  );
}

function Submissions({ user }) {
  const dispatch = useDispatch();
  const readIds = useSelector(selectReadIds);
  const openInNewTab = useSelector((state) => state.ui.openLinksInNewTab);
  const bookmarkIds = useBookmarkIds();
  const toggleBookmark = useToggleBookmark();
  const { data: items, isPending, isError, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useUserSubmissions(user);

  const handleOpen = useCallback((storyId) => dispatch(markRead(storyId)), [dispatch]);

  let list;
  if (isPending) list = <StoryRowSkeleton count={5} />;
  else if (isError && !items) list = <ErrorState title="Couldn’t load submissions" onRetry={() => refetch()} />;
  else if (items.length === 0) list = <EmptyState title="No submissions yet" />;
  else {
    list = (
      <ol className="submission-list">
        {items.map((item) => (
          <li key={item.id}>
            {'parentId' in item ? (
              <article className="submission-comment">
                <p className="submission-comment__meta">
                  Comment · {timeAgo(item.time)} · <Link to={`/item/${item.id}`}>view thread</Link>
                </p>
                <SafeHtml className="prose submission-comment__text" html={item.text} />
              </article>
            ) : (
              <StoryRow
                story={item}
                isRead={readIds.has(item.id)}
                isBookmarked={bookmarkIds.has(item.id)}
                openInNewTab={openInNewTab}
                onOpen={handleOpen}
                onToggleBookmark={toggleBookmark}
              />
            )}
          </li>
        ))}
      </ol>
    );
  }

  return (
    <section className="submissions" aria-labelledby="submissions-heading">
      <h2 id="submissions-heading" className="submissions__title">
        Submissions
      </h2>
      {list}
      {hasNextPage && (
        <button
          type="button"
          className="button submissions__more"
          onClick={() => fetchNextPage()}
          disabled={isFetchingNextPage}
        >
          {isFetchingNextPage ? 'Loading…' : 'Load more'}
        </button>
      )}
    </section>
  );
}

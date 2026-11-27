import { useEffect } from 'react';
import { Link, useParams } from 'react-router';
import { useDispatch } from 'react-redux';
import { useCommentTree, useItem } from '../features/story/storyQueries';
import { markRead } from '../features/history/readHistorySlice';
import StoryHeader from '../features/story/StoryHeader';
import CommentThread from '../features/story/CommentThread';
import SafeHtml from '../components/SafeHtml';
import PageSkeleton from '../components/PageSkeleton';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import StaleDataNotice from '../components/StaleDataNotice';
import NotFoundPage from './NotFoundPage';
import { timeAgo } from '../utils/format';
import './StoryPage.css';

export default function StoryPage() {
  const id = Number(useParams().id);
  if (!Number.isInteger(id) || id <= 0) return <NotFoundPage />;
  // Keyed by id so collapse state resets when moving between stories.
  return <StoryView key={id} id={id} />;
}

function StoryView({ id }) {
  const dispatch = useDispatch();
  const itemQuery = useItem(id);
  const treeQuery = useCommentTree(id);
  const item = itemQuery.data;

  useEffect(() => {
    dispatch(markRead(id));
  }, [dispatch, id]);

  if (itemQuery.isPending) return <PageSkeleton />;
  if (itemQuery.isError && !item) {
    return (
      <div className="page">
        <ErrorState title="Couldn’t load this story" message={itemQuery.error?.message} onRetry={() => itemQuery.refetch()} />
      </div>
    );
  }
  if (!item) {
    return (
      <div className="page">
        <EmptyState title="This item was deleted or doesn’t exist" />
      </div>
    );
  }

  const isComment = 'parentId' in item;

  return (
    <article className="page story-page">
      {isComment ? (
        <header className="story-page__comment">
          <p className="story-page__comment-meta">
            Comment by <Link to={`/user/${item.by}`}>{item.by}</Link> · {timeAgo(item.time)} ·{' '}
            <Link to={`/item/${item.parentId}`}>parent</Link>
          </p>
          <SafeHtml className="prose" html={item.text} />
        </header>
      ) : (
        <StoryHeader story={item} />
      )}

      <section className="story-page__comments" aria-labelledby="comments-heading">
        <h2 id="comments-heading" className="story-page__comments-title">
          {isComment ? 'Replies' : 'Comments'}
        </h2>

        {treeQuery.isRefetchError && (
          <StaleDataNotice onRetry={() => treeQuery.refetch()} isRetrying={treeQuery.isFetching} />
        )}
        {treeQuery.data?.source === 'firebase' && (
          <p className="story-page__fallback" role="status">
            The comment service is unavailable, so replies load as you expand each thread.
          </p>
        )}

        {treeQuery.isPending ? (
          <div className="story-page__comments-loading" aria-busy="true" aria-label="Loading comments">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="skeleton story-page__comment-skeleton" />
            ))}
          </div>
        ) : treeQuery.isError && !treeQuery.data ? (
          <ErrorState title="Couldn’t load comments" onRetry={() => treeQuery.refetch()} />
        ) : (
          <CommentThread
            comments={treeQuery.data.comments}
            onLoadReplies={treeQuery.loadReplies}
            loadingIds={treeQuery.loadingIds}
          />
        )}
      </section>
    </article>
  );
}

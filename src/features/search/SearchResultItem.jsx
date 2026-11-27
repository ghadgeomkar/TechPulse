import { Link } from 'react-router';
import SafeHtml from '../../components/SafeHtml';
import Favicon from '../../components/Favicon';
import { pluralize, timeAgo } from '../../utils/format';

// Algolia wraps matches in <em>; that HTML is sanitized like any other API HTML before rendering.
export default function SearchResultItem({ hit }) {
  if (hit.kind === 'comment') {
    return (
      <article className="search-result">
        <p className="search-result__meta">
          <Link to={`/user/${hit.by}`}>{hit.by}</Link> · {timeAgo(hit.time)} · on{' '}
          <Link to={`/item/${hit.storyId}`}>{hit.storyTitle || 'a story'}</Link>
        </p>
        <SafeHtml className="search-result__snippet prose" html={hit.highlightHtml ?? hit.text} />
        <Link className="search-result__link" to={`/item/${hit.id}`}>
          View comment
        </Link>
      </article>
    );
  }

  return (
    <article className="search-result search-result--story">
      <Favicon domain={hit.domain ?? 'news.ycombinator.com'} />
      <div>
        <h2 className="search-result__title">
          <Link to={`/item/${hit.id}`}>
            {hit.highlightHtml ? <SafeHtml as="span" html={hit.highlightHtml} /> : hit.title}
          </Link>
          {hit.domain && <span className="search-result__domain">({hit.domain})</span>}
        </h2>
        <p className="search-result__meta">
          {pluralize(hit.score, 'point')} · <Link to={`/user/${hit.by}`}>{hit.by}</Link> · {timeAgo(hit.time)} ·{' '}
          {pluralize(hit.commentCount, 'comment')}
        </p>
      </div>
    </article>
  );
}

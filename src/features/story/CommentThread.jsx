import { useCallback, useMemo, useState } from 'react';
import Comment from './Comment';
import { DEFAULT_COLLAPSE_DEPTH, flattenComments, getVisibleRows } from '../../utils/commentTree';
import { pluralize } from '../../utils/format';
import { useToast } from '../../components/toast/toastContext';
import './CommentThread.css';

function toggleInSet(set, id) {
  const next = new Set(set);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
}

export default function CommentThread({ comments, onLoadReplies, loadingIds }) {
  const { showToast } = useToast();
  // Flattened once per tree (not on every toggle); collapse state lives in small Sets of ids.
  const flat = useMemo(() => flattenComments(comments), [comments]);
  const [toggled, setToggled] = useState(() => new Set());
  const [expandedParents, setExpandedParents] = useState(() => new Set());

  const rows = useMemo(
    () => getVisibleRows(flat, { toggled, expandedParents }),
    [flat, toggled, expandedParents],
  );

  const handleToggle = useCallback(
    async (entry) => {
      if (!entry.hasUnloadedReplies) {
        setToggled((current) => toggleInSet(current, entry.id));
        return;
      }
      try {
        await onLoadReplies(entry.comment);
        // Deep threads stay collapsed by default once loaded, so flip it open for the user who asked.
        if (entry.depth >= DEFAULT_COLLAPSE_DEPTH) setToggled((current) => toggleInSet(current, entry.id));
      } catch {
        showToast({ message: 'Couldn’t load replies. Please try again.', tone: 'error' });
      }
    },
    [onLoadReplies, showToast],
  );

  if (rows.length === 0) {
    return <p className="comment-thread__empty">No comments yet.</p>;
  }

  return (
    <ol className="comment-thread">
      {rows.map((row) =>
        row.type === 'more' ? (
          <li key={row.key} className="comment-thread__more" style={{ '--depth': row.depth }}>
            <button
              type="button"
              className="button button--small"
              onClick={() => setExpandedParents((current) => new Set(current).add(row.parentId))}
            >
              Show {pluralize(row.hiddenCount, 'more reply', 'more replies')}
            </button>
          </li>
        ) : (
          <li key={row.key} className="comment-thread__item">
            <Comment
              entry={row.entry}
              collapsed={row.collapsed}
              isLoadingReplies={loadingIds?.has(row.entry.id) ?? false}
              onToggle={handleToggle}
            />
          </li>
        ),
      )}
    </ol>
  );
}

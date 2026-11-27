export const DEFAULT_COLLAPSE_DEPTH = 2;
export const REPLY_LIMIT = 5;

// Turns the nested tree into a flat, pre-ordered array once. Each entry knows its depth,
// parent, position among siblings and total descendants, so rendering never walks the tree again.
export function flattenComments(roots) {
  const flat = [];

  const visit = (comment, depth, parentId, siblingIndex, siblingCount) => {
    const entry = {
      id: comment.id,
      comment,
      depth,
      parentId,
      siblingIndex,
      siblingCount,
      descendantCount: 0,
      // Firebase fallback: replies are known by id only until the user expands the thread.
      hasUnloadedReplies: !comment.repliesLoaded && comment.kids.length > 0,
    };
    const start = flat.length;
    flat.push(entry);
    const children = comment.children ?? [];
    children.forEach((child, index) => visit(child, depth + 1, comment.id, index, children.length));
    entry.descendantCount = flat.length - start - 1;
  };

  roots.forEach((root, index) => visit(root, 0, null, index, roots.length));
  return flat;
}

export function getReplyCount(entry) {
  return entry.hasUnloadedReplies ? entry.comment.kids.length : entry.descendantCount;
}

// Threads at depth >= 2 start collapsed. `toggled` holds the ids the user flipped from that default.
export function isCollapsed(entry, toggled, collapseDepth = DEFAULT_COLLAPSE_DEPTH) {
  const hasReplies = getReplyCount(entry) > 0;
  const collapsedByDefault = hasReplies && (entry.hasUnloadedReplies || entry.depth >= collapseDepth);
  return collapsedByDefault !== toggled.has(entry.id);
}

// Picks the rows to render. Skipping a collapsed subtree is O(1) thanks to descendantCount.
// Nested replies beyond REPLY_LIMIT are replaced by one "Show N more replies" row.
export function getVisibleRows(flat, { toggled, expandedParents, replyLimit = REPLY_LIMIT }) {
  const rows = [];
  let i = 0;

  while (i < flat.length) {
    const entry = flat[i];
    const overLimit =
      entry.depth > 0 && entry.siblingIndex >= replyLimit && !expandedParents.has(entry.parentId);

    if (overLimit) {
      if (entry.siblingIndex === replyLimit) {
        rows.push({
          type: 'more',
          key: `more-${entry.parentId}`,
          parentId: entry.parentId,
          depth: entry.depth,
          hiddenCount: entry.siblingCount - replyLimit,
        });
      }
      i += entry.descendantCount + 1;
      continue;
    }

    const collapsed = isCollapsed(entry, toggled);
    rows.push({ type: 'comment', key: entry.id, entry, collapsed });
    i += collapsed ? entry.descendantCount + 1 : 1;
  }

  return rows;
}

// Immutably inserts lazily loaded replies under `parentId` (Firebase fallback mode).
export function attachReplies(comments, parentId, replies) {
  return comments.map((comment) => {
    if (comment.id === parentId) {
      return { ...comment, children: replies, repliesLoaded: true };
    }
    if (!comment.children?.length) return comment;
    return { ...comment, children: attachReplies(comment.children, parentId, replies) };
  });
}

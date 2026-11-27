import { getDomain } from '../utils/format';

// Firebase and Algolia describe the same HN item differently. These mappers give the UI
// exactly one story shape and one comment shape, whichever API the data came from.

function isRemoved(raw) {
  return !raw || raw.deleted || raw.dead;
}

function toStory({ id, title, url, by, score, time, commentCount, type, text, kids }) {
  return {
    id: Number(id),
    title: title ?? '',
    url: url || null,
    domain: getDomain(url),
    by: by ?? null,
    score: score ?? 0,
    time: time ?? 0,
    commentCount: commentCount ?? 0,
    type: type ?? 'story',
    text: text || null,
    kids: kids ?? [],
  };
}

function toComment({ id, by, time, text, parentId, storyId, kids, deleted = false }) {
  return {
    id: Number(id),
    by: by ?? null,
    time: time ?? 0,
    text: text ?? '',
    parentId: parentId ?? null,
    storyId: storyId ?? null,
    kids: kids ?? [],
    deleted,
  };
}

export function normalizeFirebaseItem(raw) {
  if (isRemoved(raw)) return null;
  if (raw.type === 'comment') {
    return toComment({
      id: raw.id,
      by: raw.by,
      time: raw.time,
      text: raw.text,
      parentId: raw.parent,
      kids: raw.kids,
    });
  }
  return toStory({
    id: raw.id,
    title: raw.title,
    url: raw.url,
    by: raw.by,
    score: raw.score,
    time: raw.time,
    commentCount: raw.descendants,
    type: raw.type,
    text: raw.text,
    kids: raw.kids,
  });
}

function algoliaStoryType(tags = []) {
  if (tags.includes('job')) return 'job';
  if (tags.includes('poll')) return 'poll';
  return 'story';
}

// A search hit (from /search or /search_by_date). Highlights stay raw here and are sanitized at render.
export function normalizeAlgoliaHit(hit) {
  if (!hit) return null;
  const tags = hit._tags ?? [];
  const highlight = hit._highlightResult ?? {};

  if (tags.includes('comment')) {
    if (!hit.comment_text) return null;
    return {
      ...toComment({
        id: hit.objectID,
        by: hit.author,
        time: hit.created_at_i,
        text: hit.comment_text,
        parentId: hit.parent_id,
        storyId: hit.story_id,
      }),
      kind: 'comment',
      storyTitle: hit.story_title ?? '',
      highlightHtml: highlight.comment_text?.value ?? null,
    };
  }

  if (!hit.title) return null;
  return {
    ...toStory({
      id: hit.objectID,
      title: hit.title,
      url: hit.url,
      by: hit.author,
      score: hit.points,
      time: hit.created_at_i,
      commentCount: hit.num_comments,
      type: algoliaStoryType(tags),
      text: hit.story_text,
      kids: hit.children,
    }),
    kind: 'story',
    highlightHtml: highlight.title?.value ?? null,
  };
}

// Algolia marks deleted comments with a null author and text. A deleted comment that still
// has replies is kept as a "[deleted]" placeholder so its replies aren't orphaned.
function normalizeAlgoliaComment(node, storyId) {
  const children = (node.children ?? [])
    .filter((child) => child.type === 'comment')
    .map((child) => normalizeAlgoliaComment(child, storyId))
    .filter(Boolean);

  const deleted = node.author == null || node.text == null;
  if (deleted && children.length === 0) return null;

  return {
    ...toComment({
      id: node.id,
      by: node.author,
      time: node.created_at_i,
      text: node.text,
      parentId: node.parent_id,
      storyId,
      kids: children.map((child) => child.id),
      deleted,
    }),
    children,
    repliesLoaded: true,
  };
}

function countComments(comments) {
  return comments.reduce((total, comment) => total + 1 + countComments(comment.children), 0);
}

export function normalizeAlgoliaTree(root) {
  if (!root) return null;
  const comments = (root.children ?? [])
    .map((child) => normalizeAlgoliaComment(child, root.id))
    .filter(Boolean);

  return {
    story: toStory({
      id: root.id,
      title: root.title,
      url: root.url,
      by: root.author,
      score: root.points,
      time: root.created_at_i,
      commentCount: countComments(comments),
      type: root.type,
      text: root.text,
      kids: comments.map((comment) => comment.id),
    }),
    comments,
  };
}

export function normalizeFirebaseUser(raw) {
  if (!raw) return null;
  return {
    id: raw.id,
    karma: raw.karma ?? 0,
    created: raw.created ?? 0,
    about: raw.about ?? '',
    submitted: raw.submitted ?? [],
  };
}

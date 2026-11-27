import { describe, expect, it } from 'vitest';
import { attachReplies, flattenComments, getReplyCount, getVisibleRows } from './commentTree';

const node = (id, children = []) => ({
  id,
  kids: children.map((child) => child.id),
  children,
  repliesLoaded: true,
});

// 1 ─┬─ 2 ─── 3 ─── 4
//    └─ 5
// 6
const tree = [node(1, [node(2, [node(3, [node(4)])]), node(5)]), node(6)];

const visibleIds = (rows) => rows.map((row) => (row.type === 'more' ? `more:${row.parentId}` : row.entry.id));

describe('flattenComments', () => {
  it('flattens in reading order with depth and reply counts', () => {
    const flat = flattenComments(tree);
    expect(flat.map((entry) => entry.id)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(flat.map((entry) => entry.depth)).toEqual([0, 1, 2, 3, 1, 0]);
    expect(flat.map((entry) => entry.descendantCount)).toEqual([4, 2, 1, 0, 0, 0]);
    expect(flat[4]).toMatchObject({ parentId: 1, siblingIndex: 1, siblingCount: 2 });
  });

  it('uses kid ids as the reply count for replies that are not loaded yet', () => {
    const [entry] = flattenComments([{ id: 9, kids: [10, 11], children: [], repliesLoaded: false }]);
    expect(entry.hasUnloadedReplies).toBe(true);
    expect(getReplyCount(entry)).toBe(2);
  });
});

describe('getVisibleRows', () => {
  const flat = flattenComments(tree);
  const none = new Set();

  it('collapses threads at depth 2 by default', () => {
    const rows = getVisibleRows(flat, { toggled: none, expandedParents: none });
    expect(visibleIds(rows)).toEqual([1, 2, 3, 5, 6]);
  });

  it('collapsing a thread hides all of its descendants', () => {
    const rows = getVisibleRows(flat, { toggled: new Set([1]), expandedParents: none });
    expect(visibleIds(rows)).toEqual([1, 6]);
  });

  it('expanding a deep thread shows its replies', () => {
    const rows = getVisibleRows(flat, { toggled: new Set([3]), expandedParents: none });
    expect(visibleIds(rows)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('replaces extra nested replies with a "show more" row', () => {
    const wide = flattenComments([node(1, [node(2), node(3), node(4)])]);
    const rows = getVisibleRows(wide, { toggled: none, expandedParents: none, replyLimit: 1 });
    expect(visibleIds(rows)).toEqual([1, 2, 'more:1']);
    expect(rows[2].hiddenCount).toBe(2);

    const expanded = getVisibleRows(wide, { toggled: none, expandedParents: new Set([1]), replyLimit: 1 });
    expect(visibleIds(expanded)).toEqual([1, 2, 3, 4]);
  });
});

describe('attachReplies', () => {
  it('inserts loaded replies without mutating the original tree', () => {
    const original = [{ id: 1, kids: [2], children: [], repliesLoaded: false }];
    const updated = attachReplies(original, 1, [node(2)]);
    expect(updated[0].children.map((child) => child.id)).toEqual([2]);
    expect(updated[0].repliesLoaded).toBe(true);
    expect(original[0].children).toEqual([]);
  });
});

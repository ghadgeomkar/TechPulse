import { describe, expect, it } from 'vitest';
import { normalizeAlgoliaHit, normalizeAlgoliaTree, normalizeFirebaseItem } from './normalizers';

const firebaseStory = {
  id: 8863,
  by: 'dhouston',
  descendants: 71,
  kids: [9224, 8917],
  score: 104,
  time: 1175714200,
  title: 'My YC app: Dropbox',
  type: 'story',
  url: 'http://www.getdropbox.com/u/2/screencast.html',
};

const algoliaHit = {
  objectID: '8863',
  author: 'dhouston',
  num_comments: 71,
  children: [9224, 8917],
  points: 104,
  created_at_i: 1175714200,
  title: 'My YC app: Dropbox',
  url: 'http://www.getdropbox.com/u/2/screencast.html',
  _tags: ['story', 'author_dhouston', 'story_8863'],
  _highlightResult: { title: { value: 'My YC app: <em>Dropbox</em>' } },
};

describe('normalizers', () => {
  it('maps Firebase and Algolia stories to the same shape', () => {
    const fromFirebase = normalizeFirebaseItem(firebaseStory);
    const { kind: _kind, highlightHtml: _highlight, ...fromAlgolia } = normalizeAlgoliaHit(algoliaHit);

    expect(fromFirebase).toEqual({
      id: 8863,
      title: 'My YC app: Dropbox',
      url: 'http://www.getdropbox.com/u/2/screencast.html',
      domain: 'getdropbox.com',
      by: 'dhouston',
      score: 104,
      time: 1175714200,
      commentCount: 71,
      type: 'story',
      text: null,
      kids: [9224, 8917],
    });
    expect(fromAlgolia).toEqual(fromFirebase);
  });

  it.each([
    ['null', null],
    ['deleted', { id: 1, type: 'comment', deleted: true }],
    ['dead', { id: 2, type: 'story', dead: true, title: 'spam' }],
  ])('filters out %s Firebase items', (_label, raw) => {
    expect(normalizeFirebaseItem(raw)).toBeNull();
  });

  it('normalizes a Firebase comment', () => {
    const comment = normalizeFirebaseItem({ id: 5, by: 'pg', parent: 1, text: 'hi', time: 10, type: 'comment' });
    expect(comment).toMatchObject({ id: 5, by: 'pg', parentId: 1, text: 'hi', kids: [], deleted: false });
  });

  it('builds a comment tree from Algolia, dropping deleted leaves but keeping deleted parents with replies', () => {
    const tree = normalizeAlgoliaTree({
      id: 1,
      title: 'Story',
      author: 'a',
      points: 10,
      created_at_i: 100,
      type: 'story',
      url: null,
      text: null,
      children: [
        { id: 2, type: 'comment', author: 'b', text: 'top', created_at_i: 101, parent_id: 1, children: [] },
        { id: 3, type: 'comment', author: null, text: null, created_at_i: 102, parent_id: 1, children: [] },
        {
          id: 4,
          type: 'comment',
          author: null,
          text: null,
          created_at_i: 103,
          parent_id: 1,
          children: [{ id: 5, type: 'comment', author: 'c', text: 'reply', created_at_i: 104, parent_id: 4, children: [] }],
        },
      ],
    });

    expect(tree.comments.map((comment) => comment.id)).toEqual([2, 4]);
    expect(tree.comments[1]).toMatchObject({ deleted: true, kids: [5] });
    expect(tree.comments[1].children[0]).toMatchObject({ id: 5, by: 'c', storyId: 1 });
    expect(tree.story.commentCount).toBe(3);
  });

  it('normalizes Algolia comment search hits', () => {
    const hit = normalizeAlgoliaHit({
      objectID: '42',
      author: 'pg',
      comment_text: 'Hello <em>world</em>',
      created_at_i: 1,
      parent_id: 41,
      story_id: 40,
      story_title: 'A story',
      _tags: ['comment'],
      _highlightResult: { comment_text: { value: 'Hello <em>world</em>' } },
    });
    expect(hit).toMatchObject({ kind: 'comment', id: 42, storyId: 40, storyTitle: 'A story' });
  });
});

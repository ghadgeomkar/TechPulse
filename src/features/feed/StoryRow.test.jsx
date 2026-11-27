import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import StoryRow from './StoryRow';

const story = {
  id: 1,
  title: 'Show HN: A fast HN reader',
  url: 'https://www.example.com/post',
  domain: 'example.com',
  by: 'pg',
  score: 42,
  time: Math.floor(Date.now() / 1000) - 3600,
  commentCount: 7,
  type: 'story',
  text: null,
  kids: [],
};

function renderRow(props) {
  return render(
    <MemoryRouter>
      <StoryRow story={story} rank={1} {...props} />
    </MemoryRouter>,
  );
}

describe('StoryRow', () => {
  it('renders title, domain, points and comment count', () => {
    renderRow({ onToggleBookmark: vi.fn() });
    expect(screen.getByRole('link', { name: story.title })).toHaveAttribute('href', story.url);
    expect(screen.getByText('(example.com)')).toBeInTheDocument();
    expect(screen.getByText('42 points')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '7 comments' })).toHaveAttribute('href', '/item/1');
  });

  it('toggles the bookmark with the current state', async () => {
    const onToggleBookmark = vi.fn();
    const { rerender } = renderRow({ onToggleBookmark, isBookmarked: false });

    const button = screen.getByRole('button', { name: `Bookmark: ${story.title}` });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(button);
    expect(onToggleBookmark).toHaveBeenCalledWith(story, false);

    rerender(
      <MemoryRouter>
        <StoryRow story={story} rank={1} onToggleBookmark={onToggleBookmark} isBookmarked />
      </MemoryRouter>,
    );
    expect(screen.getByRole('button', { name: `Remove bookmark: ${story.title}` })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('marks the story as read when opened', async () => {
    const onOpen = vi.fn();
    renderRow({ onOpen });
    await userEvent.click(screen.getByRole('link', { name: '7 comments' }));
    expect(onOpen).toHaveBeenCalledWith(1);
  });
});

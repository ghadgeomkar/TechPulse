import './BookmarkButton.css';

export default function BookmarkButton({ isBookmarked, onClick, title }) {
  return (
    <button
      type="button"
      className="bookmark-button"
      aria-pressed={isBookmarked}
      aria-label={isBookmarked ? `Remove bookmark: ${title}` : `Bookmark: ${title}`}
      onClick={onClick}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path
          d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"
          fill={isBookmarked ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

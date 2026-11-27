import './StoryRow.css';

// Same height as a real row (shared CSS variable), so content replacing it causes no layout shift.
export default function StoryRowSkeleton({ count = 8 }) {
  return Array.from({ length: count }, (_, index) => (
    <div key={index} className="story-row-skeleton" aria-hidden="true">
      <div className="skeleton favicon" />
      <div className="story-row-skeleton__body">
        <div className="skeleton story-row-skeleton__title" />
        <div className="skeleton story-row-skeleton__meta" />
      </div>
    </div>
  ));
}

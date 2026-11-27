import './PageSkeleton.css';

// Suspense fallback for lazy routes: roughly the shape of a page so the swap doesn't jump.
export default function PageSkeleton() {
  return (
    <div className="page page-skeleton" aria-busy="true" aria-label="Loading page">
      <div className="skeleton page-skeleton__title" />
      <div className="skeleton page-skeleton__line" />
      <div className="skeleton page-skeleton__line" />
      <div className="skeleton page-skeleton__line page-skeleton__line--short" />
    </div>
  );
}

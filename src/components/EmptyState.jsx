import './StateViews.css';

export default function EmptyState({ title, message, children }) {
  return (
    <div className="state-view">
      <p className="state-view__title">{title}</p>
      {message && <p className="state-view__message">{message}</p>}
      {children}
    </div>
  );
}

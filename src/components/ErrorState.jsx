import './StateViews.css';

export default function ErrorState({ title = 'Couldn’t load this', message, onRetry }) {
  return (
    <div className="state-view state-view--error" role="alert">
      <p className="state-view__title">{title}</p>
      {message && <p className="state-view__message">{message}</p>}
      {onRetry && (
        <button type="button" className="button" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

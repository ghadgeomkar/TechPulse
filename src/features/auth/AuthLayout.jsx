import { useDispatch, useSelector } from 'react-redux';
import { clearAuthError, logInGoogle, selectAuth } from './authSlice';
import { isFirebaseConfigured } from '../../services/firebase';
import './AuthLayout.css';

// Shared frame for /login and /signup: title, server error, Google button and the form itself.
// On success the page itself redirects (status becomes "authenticated").
export default function AuthLayout({ title, children, footer }) {
  const dispatch = useDispatch();
  const { error, isSubmitting } = useSelector(selectAuth);

  return (
    <div className="page auth-page">
      <div className="auth-card">
        <h1 className="page__title">{title}</h1>
        <p className="auth-card__hint">Optional: everything works without an account. Logging in syncs bookmarks across devices.</p>

        {!isFirebaseConfigured && (
          <p className="auth-card__notice" role="status">
            Login isn’t configured for this deployment. You can keep using the app as a guest.
          </p>
        )}

        {error && (
          <div className="auth-card__error" role="alert">
            <span>{error}</span>
            <button type="button" className="button button--ghost button--small" onClick={() => dispatch(clearAuthError())}>
              Dismiss
            </button>
          </div>
        )}

        {children}

        <div className="auth-card__divider">or</div>
        <button
          type="button"
          className="button auth-card__google"
          onClick={() => dispatch(logInGoogle())}
          disabled={isSubmitting || !isFirebaseConfigured}
        >
          Continue with Google
        </button>
        <p className="auth-card__footer">{footer}</p>
      </div>
    </div>
  );
}

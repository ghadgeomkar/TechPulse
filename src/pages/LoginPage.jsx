import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, Navigate, useLocation } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { logIn, selectAuth } from '../features/auth/authSlice';
import { loginSchema } from '../features/auth/authSchemas';
import AuthLayout from '../features/auth/AuthLayout';
import { isFirebaseConfigured } from '../services/firebase';

export default function LoginPage() {
  const dispatch = useDispatch();
  const location = useLocation();
  const { status, isSubmitting } = useSelector(selectAuth);
  const returnTo = location.state?.from ?? '/';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } });

  // Covers both a signed-in user opening this page and a successful login (back to where they came from).
  if (status === 'authenticated') return <Navigate to={returnTo} replace />;

  const onSubmit = (values) => dispatch(logIn(values));

  return (
    <AuthLayout
      title="Log in"
      footer={
        <>
          New here?{' '}
          <Link to="/signup" state={{ from: returnTo }}>
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="field">
          <label htmlFor="login-email" className="field__label">
            Email
          </label>
          <input
            id="login-email"
            className="field__input"
            type="email"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'login-email-error' : undefined}
            {...register('email')}
          />
          {errors.email && (
            <span id="login-email-error" className="field__error">
              {errors.email.message}
            </span>
          )}
        </div>
        <div className="field">
          <label htmlFor="login-password" className="field__label">
            Password
          </label>
          <input
            id="login-password"
            className="field__input"
            type="password"
            autoComplete="current-password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? 'login-password-error' : undefined}
            {...register('password')}
          />
          {errors.password && (
            <span id="login-password-error" className="field__error">
              {errors.password.message}
            </span>
          )}
        </div>
        <button
          type="submit"
          className="button button--primary auth-card__submit"
          disabled={isSubmitting || !isFirebaseConfigured}
        >
          {isSubmitting ? 'Logging in…' : 'Log in'}
        </button>
      </form>
    </AuthLayout>
  );
}

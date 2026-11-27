import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, Navigate, useLocation } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { selectAuth, signUp } from '../features/auth/authSlice';
import { signupSchema } from '../features/auth/authSchemas';
import AuthLayout from '../features/auth/AuthLayout';
import { isFirebaseConfigured } from '../services/firebase';

const FIELDS = [
  { name: 'displayName', label: 'Display name', type: 'text', autoComplete: 'nickname' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'password', label: 'Password', type: 'password', autoComplete: 'new-password' },
  { name: 'confirmPassword', label: 'Confirm password', type: 'password', autoComplete: 'new-password' },
];

export default function SignupPage() {
  const dispatch = useDispatch();
  const location = useLocation();
  const { status, isSubmitting } = useSelector(selectAuth);
  const returnTo = location.state?.from ?? '/';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(signupSchema),
    defaultValues: { displayName: '', email: '', password: '', confirmPassword: '' },
  });

  // Covers both a signed-in user opening this page and a successful sign-up (back to where they came from).
  if (status === 'authenticated') return <Navigate to={returnTo} replace />;

  const onSubmit = ({ displayName, email, password }) => dispatch(signUp({ displayName, email, password }));

  return (
    <AuthLayout
      title="Create an account"
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" state={{ from: returnTo }}>
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        {FIELDS.map((field) => {
          const id = `signup-${field.name}`;
          const error = errors[field.name];
          return (
            <div key={field.name} className="field">
              <label htmlFor={id} className="field__label">
                {field.label}
              </label>
              <input
                id={id}
                className="field__input"
                type={field.type}
                autoComplete={field.autoComplete}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${id}-error` : undefined}
                {...register(field.name)}
              />
              {error && (
                <span id={`${id}-error`} className="field__error">
                  {error.message}
                </span>
              )}
            </div>
          );
        })}
        <button
          type="submit"
          className="button button--primary auth-card__submit"
          disabled={isSubmitting || !isFirebaseConfigured}
        >
          {isSubmitting ? 'Creating account…' : 'Sign up'}
        </button>
      </form>
    </AuthLayout>
  );
}

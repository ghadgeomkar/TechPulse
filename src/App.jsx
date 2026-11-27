import { lazy, Suspense, useEffect } from 'react';
import { Outlet, Route, Routes, useLocation } from 'react-router';
import Header from './components/Header';
import OfflineBanner from './components/OfflineBanner';
import ErrorBoundary from './components/ErrorBoundary';
import PageSkeleton from './components/PageSkeleton';
import FeedPage from './pages/FeedPage';
import NotFoundPage from './pages/NotFoundPage';
import { FEEDS } from './services/hn';
import { useAuthBootstrap } from './features/auth/useAuthBootstrap';
import { useGuestMergeOnLogin } from './features/bookmarks/useGuestMergeOnLogin';
import { useApplyUiPreferences } from './features/ui/useApplyUiPreferences';

// The feed is the landing page, so it ships in the main bundle. Every other route is split into
// its own chunk and only downloaded when visited.
const StoryPage = lazy(() => import('./pages/StoryPage'));
const SearchPage = lazy(() => import('./pages/SearchPage'));
const BookmarksPage = lazy(() => import('./pages/BookmarksPage'));
const UserPage = lazy(() => import('./pages/UserPage'));
const InsightsPage = lazy(() => import('./pages/InsightsPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const SignupPage = lazy(() => import('./pages/SignupPage'));

const isFeedPath = (pathname) => pathname === '/' || Object.hasOwn(FEEDS, pathname.slice(1));

function AppLayout() {
  const { pathname } = useLocation();

  // New pages start at the top. Feeds restore their own saved position instead.
  useEffect(() => {
    if (!isFeedPath(pathname)) window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <Header />
      <OfflineBanner />
      <main id="main-content" tabIndex={-1}>
        <ErrorBoundary resetKey={pathname}>
          <Suspense fallback={<PageSkeleton />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
    </>
  );
}

export default function App() {
  useAuthBootstrap();
  useGuestMergeOnLogin();
  useApplyUiPreferences();

  return (
    <Routes>
      <Route element={<AppLayout />}>
        {/* One route for every feed, so switching feeds keeps the same component (and its previous data). */}
        <Route path="/:feed?" element={<FeedPage />} />
        <Route path="/item/:id" element={<StoryPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/bookmarks" element={<BookmarksPage />} />
        <Route path="/user/:id" element={<UserPage />} />
        <Route path="/insights" element={<InsightsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

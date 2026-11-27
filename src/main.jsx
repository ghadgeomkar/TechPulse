import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { store } from './app/store';
import { queryClient } from './app/queryClient';
import { persistOptions } from './app/persister';
import ToastProvider from './components/toast/ToastProvider';
import App from './App';
import './styles/variables.css';
import './styles/global.css';

// Devtools only exist in development; in production this is a constant `null` and gets tree-shaken.
const ReactQueryDevtools = import.meta.env.DEV
  ? lazy(() => import('@tanstack/react-query-devtools').then((m) => ({ default: m.ReactQueryDevtools })))
  : null;

// We restore feed scroll positions ourselves; the browser's own restoration would fight the virtualizer.
if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <PersistQueryClientProvider client={queryClient} persistOptions={persistOptions}>
        <BrowserRouter>
          <ToastProvider>
            <App />
          </ToastProvider>
        </BrowserRouter>
        {ReactQueryDevtools && (
          <Suspense fallback={null}>
            <ReactQueryDevtools buttonPosition="bottom-left" />
          </Suspense>
        )}
      </PersistQueryClientProvider>
    </Provider>
  </StrictMode>,
);


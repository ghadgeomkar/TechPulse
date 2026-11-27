// The only module in the app that calls fetch(). Everything else goes through getJson().
export const REQUEST_TIMEOUT_MS = 10_000;
const MAX_RETRIES = 2;

export class HttpError extends Error {
  // status 0 means the request never got an HTTP response (offline, DNS, CORS or timeout).
  constructor(status, message, { url, isTimeout = false } = {}) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.url = url;
    this.isTimeout = isTimeout;
  }
}

export function buildUrl(base, path, params = {}) {
  const url = new URL(path, base);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, value);
  }
  return url.toString();
}

export async function getJson(url, { signal, timeout = REQUEST_TIMEOUT_MS } = {}) {
  // Timeout + React Query's signal: a slow request gives up after 10s, and a superseded one is cancelled at once.
  const timeoutSignal = AbortSignal.timeout(timeout);
  const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;

  let response;
  try {
    response = await fetch(url, { signal: combinedSignal, headers: { Accept: 'application/json' } });
  } catch (error) {
    // Cancelled by the caller: rethrow untouched so React Query treats it as a cancellation, not a failure.
    if (signal?.aborted) throw error;
    if (timeoutSignal.aborted) {
      throw new HttpError(0, 'The request timed out', { url, isTimeout: true });
    }
    throw new HttpError(0, 'Network error, check your connection', { url });
  }

  if (!response.ok) {
    throw new HttpError(response.status, `Request failed with status ${response.status}`, { url });
  }
  return response.json();
}

// Retry only what can succeed on a second try: network errors, timeouts, 5xx, 408 and 429.
// Other 4xx (404, 400...) won't change, so retrying them just wastes requests.
export function shouldRetry(failureCount, error) {
  if (failureCount >= MAX_RETRIES) return false;
  if (!(error instanceof HttpError)) return false;
  const { status } = error;
  return status === 0 || status === 408 || status === 429 || status >= 500;
}

// Exponential backoff with jitter so many clients don't retry in lockstep.
export function retryDelay(attemptIndex) {
  const base = Math.min(1000 * 2 ** attemptIndex, 8000);
  return base + Math.round(Math.random() * 300);
}

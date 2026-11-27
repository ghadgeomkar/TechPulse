import { afterEach, describe, expect, it, vi } from 'vitest';
import { HttpError, getJson, retryDelay, shouldRetry } from './apiClient';

const jsonResponse = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

// A fetch that never resolves on its own, only rejects when its signal aborts (like the real one).
const hangingFetch = (_url, { signal }) =>
  new Promise((_resolve, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason));
  });

describe('getJson', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('returns parsed JSON on success', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse([1, 2, 3])));
    await expect(getJson('https://example.test/ids.json')).resolves.toEqual([1, 2, 3]);
  });

  it('throws an HttpError carrying the status for non-2xx responses', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({}, 503)));
    const error = await getJson('https://example.test/x').catch((err) => err);
    expect(error).toBeInstanceOf(HttpError);
    expect(error.status).toBe(503);
  });

  it('turns a timeout into an HttpError with status 0', async () => {
    vi.stubGlobal('fetch', vi.fn(hangingFetch));
    const error = await getJson('https://example.test/slow', { timeout: 20 }).catch((err) => err);
    expect(error).toBeInstanceOf(HttpError);
    expect(error.status).toBe(0);
    expect(error.isTimeout).toBe(true);
  });

  it('passes a caller abort straight through (not an HttpError)', async () => {
    vi.stubGlobal('fetch', vi.fn(hangingFetch));
    const controller = new AbortController();
    const pending = getJson('https://example.test/x', { signal: controller.signal });
    controller.abort();
    const error = await pending.catch((err) => err);
    expect(error).not.toBeInstanceOf(HttpError);
    expect(error.name).toBe('AbortError');
  });

  it('wraps network failures as status 0', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    const error = await getJson('https://example.test/x').catch((err) => err);
    expect(error).toBeInstanceOf(HttpError);
    expect(error.status).toBe(0);
  });
});

describe('shouldRetry', () => {
  it.each([0, 408, 429, 500, 503])('retries status %i', (status) => {
    expect(shouldRetry(0, new HttpError(status, 'x'))).toBe(true);
  });

  it.each([400, 401, 403, 404])('never retries status %i', (status) => {
    expect(shouldRetry(0, new HttpError(status, 'x'))).toBe(false);
  });

  it('stops after 2 retries', () => {
    const error = new HttpError(500, 'x');
    expect(shouldRetry(1, error)).toBe(true);
    expect(shouldRetry(2, error)).toBe(false);
  });

  it('does not retry unknown errors (e.g. bugs in our own code)', () => {
    expect(shouldRetry(0, new Error('oops'))).toBe(false);
  });
});

describe('retryDelay', () => {
  it('grows exponentially with a little jitter', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    expect(retryDelay(0)).toBe(1000);
    expect(retryDelay(1)).toBe(2000);
    expect(retryDelay(10)).toBe(8000);
  });
});

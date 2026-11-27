import { describe, expect, it } from 'vitest';
import { pLimit } from './pLimit';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

describe('pLimit', () => {
  it('never runs more tasks than the limit at once', async () => {
    const limit = pLimit(3);
    let running = 0;
    let maxRunning = 0;

    const task = async () => {
      running++;
      maxRunning = Math.max(maxRunning, running);
      await delay(5);
      running--;
    };

    await Promise.all(Array.from({ length: 12 }, () => limit(task)));
    expect(maxRunning).toBe(3);
  });

  it('keeps results in input order even when tasks finish out of order', async () => {
    const limit = pLimit(2);
    const durations = [30, 5, 20, 1];
    const results = await Promise.all(
      durations.map((ms, index) => limit(async () => {
        await delay(ms);
        return index;
      })),
    );
    expect(results).toEqual([0, 1, 2, 3]);
  });

  it('keeps going after a task rejects', async () => {
    const limit = pLimit(1);
    const failing = limit(() => Promise.reject(new Error('boom')));
    const next = limit(() => 'ok');
    await expect(failing).rejects.toThrow('boom');
    await expect(next).resolves.toBe('ok');
  });

  it('rejects an invalid concurrency', () => {
    expect(() => pLimit(0)).toThrow(TypeError);
  });
});

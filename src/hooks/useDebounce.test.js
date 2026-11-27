import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useDebounce } from './useDebounce';

describe('useDebounce', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('only updates after the value stops changing for the delay', () => {
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 400), {
      initialProps: { value: 're' },
    });

    rerender({ value: 'rea' });
    act(() => vi.advanceTimersByTime(300));
    rerender({ value: 'react' });
    act(() => vi.advanceTimersByTime(300));
    expect(result.current).toBe('re');

    act(() => vi.advanceTimersByTime(100));
    expect(result.current).toBe('react');
  });

  it('clears the pending timer on unmount', () => {
    const { rerender, unmount } = renderHook(({ value }) => useDebounce(value, 400), {
      initialProps: { value: 'a' },
    });
    rerender({ value: 'ab' });
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});

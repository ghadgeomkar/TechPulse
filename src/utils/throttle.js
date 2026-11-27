// Trailing-edge throttle: runs at most once per `wait` ms with the latest arguments.
export function throttle(fn, wait) {
  let timer = null;
  let lastArgs = [];

  const throttled = (...args) => {
    lastArgs = args;
    if (timer) return;
    timer = setTimeout(() => {
      timer = null;
      fn(...lastArgs);
    }, wait);
  };

  throttled.flush = () => {
    if (!timer) return;
    clearTimeout(timer);
    timer = null;
    fn(...lastArgs);
  };

  return throttled;
}

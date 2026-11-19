import { useCallback, useRef } from "react";

// Counts quick repeated taps on an element. Fires onUnlock once the count is reached.
export default function useSecretTaps(count, onUnlock) {
  const state = useRef({ n: 0, last: 0 });

  return useCallback(() => {
    const now = Date.now();
    if (now - state.current.last > 1500) state.current.n = 0;
    state.current.last = now;
    state.current.n += 1;
    if (state.current.n >= count) {
      state.current.n = 0;
      if (onUnlock) onUnlock();
    }
  }, [count, onUnlock]);
}
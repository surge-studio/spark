'use client';

import { useEffect, useState } from 'react';

// Read after hydration. Write only on an explicit user action, never on mount
// Or in response to the available space changing.
export function useStudioPreference<T>(
  key: string | undefined,
  initial: T,
  accept: (candidate: unknown) => candidate is T
) {
  const [state, setState] = useState<{ key?: string; value: T }>({
    key,
    value: initial,
  });

  useEffect(() => {
    if (!key) {
      return;
    }

    try {
      const stored = localStorage.getItem(key);

      if (stored !== null) {
        const value: unknown = JSON.parse(stored);

        if (accept(value)) {
          setState({ key, value });
        }
      }
    } catch {
      // Storage may be disabled, full or from a different version of the app.
    }
  }, [key, accept]);

  function save(value: T) {
    setState({ key, value });

    if (key) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        // Always keep the current session usable.
      }
    }
  }

  return [state.key === key ? state.value : initial, save] as const;
}

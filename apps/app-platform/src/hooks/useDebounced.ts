import { useEffect, useState } from "react";

/**
 * `value` once it stopped changing for `delay` milliseconds.
 *
 * @param value The value that changes, e.g. what the user types.
 * @param delay Milliseconds without a change.
 * @returns The value as it was when it last settled.
 */
export function useDebounced(value: string, delay: number): string {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

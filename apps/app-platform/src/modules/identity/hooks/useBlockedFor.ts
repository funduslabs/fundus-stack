import { useEffect, useState } from "react";

/**
 * Seconds an action stays off after a `429`, until `Retry-After`.
 *
 * @returns The seconds, `0` while it is on, and how to turn it off for some seconds.
 */
export function useBlockedFor(): readonly [number, (seconds: number) => void] {
  const [blockedFor, setBlockedFor] = useState(0);
  useEffect(() => {
    if (blockedFor === 0) return undefined;
    const timer = setTimeout(() => setBlockedFor(0), blockedFor * 1000);
    return () => clearTimeout(timer);
  }, [blockedFor]);
  return [blockedFor, setBlockedFor];
}

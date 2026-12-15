import { useEffect, useState } from "react";

/**
 * Seconds until `timestamp`, re-rendered every second. Key the calling
 * component by `timestamp`, so a new target starts afresh.
 *
 * @param timestamp An ISO 8601 time, or `null`.
 * @returns The whole seconds left, `0` once it passed, or `null` for `null` or an unreadable time.
 */
export function useSecondsUntil(timestamp: string | null): number | null {
  const parsed = timestamp === null ? Number.NaN : Date.parse(timestamp);
  // An unreadable timestamp counts as "no resend left", never as "available".
  const target = Number.isFinite(parsed) ? parsed : null;
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (target === null || now >= target) return;
    // Reads the clock when the timeout fires, so a deadline that passed meanwhile is not missed.
    const timeout = setTimeout(() => setNow(Date.now()), Math.min(1000, Math.max(0, target - Date.now())));
    return () => clearTimeout(timeout);
  }, [target, now]);
  return target === null ? null : Math.max(0, Math.ceil((target - now) / 1000));
}

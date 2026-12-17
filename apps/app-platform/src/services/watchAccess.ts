import type { IWatchAccessArgs } from "../interfaces/IWatchAccessArgs.ts";
import { createAccessCheck } from "./createAccessCheck.ts";
import { createAccessCompare } from "./createAccessCompare.ts";

/** How often the host checks access while the page is visible. */
const CHECK_INTERVAL_MS = 60_000;

/**
 * Checks access again every minute while the page is visible and when it
 * becomes visible: realtime events do not reach every user whose access
 * changed (a role changed by an admin, a module registered by another
 * owner) and may be lost. `onRestart` runs once when the session or tenant
 * is gone (`401`, `404`) or the user or tenant differ; `onPermissions` runs
 * when the permissions differ, so `isEnabled` of the modules runs again
 * without loading the page again; `onModules` runs once when the list of
 * modules differs. Other failures are ignored until the next check; a check
 * that takes longer than 15 s no longer blocks the next one. `checkOn` adds
 * checks on demand, e.g. on access events.
 *
 * @param input The session and modules the page started with, and what to call on a change.
 * @returns The function that stops watching.
 */
export function watchAccess(input: IWatchAccessArgs): () => void {
  const check = createAccessCheck((stop) => createAccessCompare(input, stop));
  const timer = setInterval(check, CHECK_INTERVAL_MS);
  input.checkOn?.(check);
  document.addEventListener("visibilitychange", check);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", check);
  };
}

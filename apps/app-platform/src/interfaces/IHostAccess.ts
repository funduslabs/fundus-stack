import type { IHostSession } from "./IHostSession.ts";

/** The user's session as it changes while the page is open: other permissions update it. */
export interface IHostAccess {
  /** The current session. */
  readonly session: () => IHostSession;
  /** Calls `listener` whenever the session changes; returns the function that unsubscribes. */
  readonly subscribe: (listener: () => void) => () => void;
  /** Takes other permissions: `isEnabled` of every module runs again, the pages see them at once. */
  readonly setPermissions: (permissions: readonly string[]) => void;
}

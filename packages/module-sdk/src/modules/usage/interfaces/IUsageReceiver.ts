import type { IUsageEvent } from "./IUsageEvent.ts";
import type { IUsagePage } from "./IUsagePage.ts";

/** The value of a plugin of `platformUsageReceivers`. */
export interface IUsageReceiver {
  /**
   * Called before the host renders the next page, so that a recording can
   * stop in time, and once with the current page when the receiver arrives.
   * The navigation waits for it: return at once.
   */
  readonly onPageAnnounced?: (page: IUsagePage) => void;
  /** Gets every usage event, after the code that caused it has finished. Nobody waits for a promise it returns. */
  readonly onEvent: (event: IUsageEvent) => void | Promise<void>;
}

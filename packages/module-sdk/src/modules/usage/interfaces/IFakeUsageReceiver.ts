import type { IUsageEvent } from "./IUsageEvent.ts";
import type { IUsagePage } from "./IUsagePage.ts";
import type { IUsageReceiver } from "./IUsageReceiver.ts";

/** A receiver that keeps what it gets, for tests and stories. */
export interface IFakeUsageReceiver extends IUsageReceiver {
  /** Every page announced, in order. */
  readonly pages: readonly IUsagePage[];
  /** Every event, in order. */
  readonly events: readonly IUsageEvent[];
}

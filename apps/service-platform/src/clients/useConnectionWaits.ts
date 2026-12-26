import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import type { IConnectionWaits } from "../interfaces/IConnectionWaits.ts";

/** How often this replica waited too long for a connection of the pool, which `observeConnectionWaits` reports. */
export const useConnectionWaits: IMemoized<IConnectionWaits> = memoize(() => {
  let exceeded = 0;
  return {
    countExceeded: () => {
      exceeded += 1;
    },
    exceeded: () => exceeded,
  };
});

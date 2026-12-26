import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { definePlatformOutbox } from "../services/definePlatformOutbox.ts";
import type { IPlatformOutbox } from "../interfaces/IPlatformOutbox.ts";
import { valueOrExit } from "../services/valueOrExit.ts";

/** The outbox of the platform (`definePlatformOutbox`). */
export const usePlatformOutbox: IMemoized<IPlatformOutbox> = memoize(() =>
  valueOrExit(definePlatformOutbox()),
);

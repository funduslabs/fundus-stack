import { type IMemoized, memoize } from "@fundusstack/core";
import { definePlatformOutbox } from "../services/definePlatformOutbox.ts";
import type { PlatformOutbox } from "../interfaces/PlatformOutbox.ts";
import { valueOrExit } from "../services/valueOrExit.ts";

/** The outbox of the platform (`definePlatformOutbox`). */
export const usePlatformOutbox: IMemoized<PlatformOutbox> = memoize(() =>
  valueOrExit(definePlatformOutbox()),
);

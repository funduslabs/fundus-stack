import type { FundusEvent } from "@fundusstack/core";

/**
 * Receives the realtime events of one tenant on this replica.
 */
export type RealtimeListener = (event: FundusEvent) => void;

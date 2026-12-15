import type { EventEnvelope } from "@fundusstack/core";

/**
 * Receives the realtime events of one tenant on this replica.
 */
export type RealtimeListener = (event: EventEnvelope) => void;

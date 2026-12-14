import type { EventEnvelope } from "@funduslabs/core";

/**
 * Receives the realtime events of one tenant on this replica.
 */
export type RealtimeListener = (event: EventEnvelope) => void;

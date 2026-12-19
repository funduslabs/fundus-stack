import type { IEventEnvelope } from "@fundusstack/core";

/**
 * Receives the realtime events of one tenant on this replica.
 */
export interface IRealtimeListener {
  (event: IEventEnvelope): void;
}

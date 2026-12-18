import type { IEventEnvelope } from "@fundusstack/core";
import type { RealtimeListenInput } from "./RealtimeListenInput.ts";

/**
 * Fan-out of realtime events between replicas through Valkey pub/sub
 * (ADR G-0011 §8.7). The channel may lose events.
 */
export interface RealtimeHub {
  /** Publishes an event to every replica, on the channel of its tenant. */
  readonly publish: (event: IEventEnvelope) => Promise<void>;
  /** Starts listening once the subscription is active; resolves to the function that stops it. */
  readonly listen: (input: RealtimeListenInput) => Promise<() => void>;
  /** Resolves when Valkey answers. */
  readonly ping: () => Promise<void>;
  /** Closes the connections. */
  readonly close: () => Promise<void>;
}

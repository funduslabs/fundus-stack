import type { IEventEnvelope } from "@fundusstack/platform-sdk/core";
import type { IListenArgs } from "./IListenArgs.ts";

/**
 * Fan-out of realtime events between replicas through Valkey pub/sub.
 * The channel may lose events.
 */
export interface IRealtimeHub {
  /** Publishes an event to every replica, on the channel of its tenant. */
  readonly publish: (event: IEventEnvelope) => Promise<void>;
  /** Starts listening once the subscription is active; resolves to the function that stops it. */
  readonly listen: (input: IListenArgs) => Promise<() => void>;
  /** Resolves when Valkey answers. */
  readonly ping: () => Promise<void>;
  /** Closes the connections. */
  readonly close: () => Promise<void>;
}

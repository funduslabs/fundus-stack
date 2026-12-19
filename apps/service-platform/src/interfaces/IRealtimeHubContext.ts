import type { Valkey } from "iovalkey";
import type { IRealtimeListener } from "./IRealtimeListener.ts";

/** What the functions of one replica's realtime hub share. */
export interface IRealtimeHubContext {
  /** The connection that publishes events. */
  readonly publisher: Valkey;
  /** The connection that subscribes to the events of every tenant. */
  readonly subscriber: Valkey;
  /** This replica's listeners, by tenant id. */
  readonly listeners: Map<string, Set<IRealtimeListener>>;
  /** The subscription in progress or done, by channel pattern; absent before the first listener and after a failure. */
  readonly subscriptions: Map<string, Promise<void>>;
}

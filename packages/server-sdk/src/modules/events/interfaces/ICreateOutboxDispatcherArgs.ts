import type { ILogger } from "@fundusstack/platform-sdk/core";
import type { ITelemetry } from "../../http/interfaces/ITelemetry.ts";
import type { IOutbox } from "./IOutbox.ts";
import type { IOutboxExecute } from "./IOutboxExecute.ts";
import type { IOutboxTargets } from "./IOutboxTargets.ts";

/**
 * What `createOutboxDispatcher` needs.
 */
export interface ICreateOutboxDispatcherArgs<TUpdate, TFilter> {
  /** The outbox it works off. */
  readonly outbox: IOutbox<TUpdate, TFilter>;
  /**
   * Runs one statement in a transaction of its own that sees the messages
   * of every tenant (e.g. under a row-level security policy for the
   * dispatcher).
   */
  readonly execute: IOutboxExecute;
  /** Where messages are delivered. */
  readonly targets: IOutboxTargets<TUpdate, TFilter>;
  /**
   * Whether the relationship target can take changes yet, asked before every
   * claim; always when absent. While it returns `false`, relationship
   * changes stay queued without using up an attempt, and events are
   * delivered.
   */
  readonly isRelationshipTargetReady?: () => boolean;
  /** Where failures are reported (`warn`). */
  readonly logger: ILogger;
  /**
   * The tracer of the service: every round and every message gets a span of
   * its own (policy § 10.7 (4)), an event's linked to the event's
   * `traceparent`. Without it the targets still get trace ids that continue
   * the event's trace.
   */
  readonly telemetry?: Pick<ITelemetry, "tracer">;
  /** Messages one replica claims at once; default 20. */
  readonly batchSize?: number;
  /** Attempts before a message is `dead`; default 10. */
  readonly maxAttempts?: number;
  /**
   * How long a claimed message stays with its replica, in milliseconds;
   * default one minute. The lease is confirmed and extended right before
   * each delivery, so it must exceed one delivery (the targets' timeouts);
   * a replica whose lease ran out does not deliver.
   */
  readonly leaseMs?: number;
  /** Delay before the first retry, doubled with every attempt, in milliseconds; default five seconds. */
  readonly retryMs?: number;
  /** Pause when nothing was due, in milliseconds; default one second. */
  readonly pollMs?: number;
  /** How long `processed` messages are kept, in milliseconds; default seven days. `dead` ones stay. */
  readonly retentionMs?: number;
}

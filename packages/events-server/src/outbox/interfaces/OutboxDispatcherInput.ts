import type { Logger } from "@funduslabs/core";
import type { Outbox } from "./Outbox.ts";
import type { OutboxExecute } from "./OutboxExecute.ts";
import type { OutboxTargets } from "./OutboxTargets.ts";

/**
 * What `createOutboxDispatcher` needs.
 */
export interface OutboxDispatcherInput<TUpdate, TFilter> {
  /** The outbox it works off. */
  readonly outbox: Outbox<TUpdate, TFilter>;
  /**
   * Runs one statement in a transaction of its own that sees the messages
   * of every tenant (e.g. under a row-level security policy for the
   * dispatcher).
   */
  readonly execute: OutboxExecute;
  /** Where messages are delivered. */
  readonly targets: OutboxTargets<TUpdate, TFilter>;
  /** Where failures are reported (`warn`). */
  readonly logger: Logger;
  /** Messages one replica claims at once; default 20. */
  readonly batchSize?: number;
  /** Attempts before a message is `dead`; default 10. */
  readonly maxAttempts?: number;
  /**
   * How long a claimed message stays with its replica, in milliseconds;
   * default one minute. Make it longer than a whole batch may take: a
   * message whose lease ends is claimed again and delivered twice (the
   * stale outcome is then ignored).
   */
  readonly leaseMs?: number;
  /** Delay before the first retry, doubled with every attempt, in milliseconds; default five seconds. */
  readonly retryMs?: number;
  /** Pause when nothing was due, in milliseconds; default one second. */
  readonly pollMs?: number;
  /** How long `processed` messages are kept, in milliseconds; default seven days. `dead` ones stay. */
  readonly retentionMs?: number;
}

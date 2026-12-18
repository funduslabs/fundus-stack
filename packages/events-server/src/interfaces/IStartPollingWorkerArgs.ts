import type { ILogger } from "@fundusstack/core";
import type { Telemetry, TraceContext } from "@fundusstack/server";

/**
 * What {@link startPollingWorker} runs.
 */
export interface IStartPollingWorkerArgs {
  /**
   * One round of work, in a span of its own; `more` runs the next round at
   * once, `idle` waits. It gets the trace context of its span, for the
   * events it emits and the calls it makes.
   */
  readonly runRound: (trace: TraceContext) => Promise<"more" | "idle">;
  /** Runs once a round found nothing more to do, before waiting (e.g. purging old rows), in a span of its own. */
  readonly whenIdle?: (trace: TraceContext) => Promise<void>;
  /** How long to wait after an idle round, in milliseconds. */
  readonly intervalMs: number;
  /** Where a failed round is reported (`warn`). */
  readonly logger: ILogger;
  /** Which worker a failed round belongs to, e.g. `outbox`; the field `worker` of its log entry and the name of its spans. */
  readonly name: string;
  /** The tracer of the service; without it rounds still get trace ids, but no span is recorded. */
  readonly telemetry?: Pick<Telemetry, "tracer">;
}

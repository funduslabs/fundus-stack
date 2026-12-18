import type { IOutboxExecute } from "./IOutboxExecute.ts";

/**
 * The caller's open tenant transaction, in which a state change writes its
 * outbox messages, so both commit together (ADR G-0011 §8.2).
 */
export interface IOutboxTransaction {
  /** The tenant of the transaction; every message gets it. */
  readonly tenantId: string;
  /** Runs a statement inside that transaction. */
  readonly execute: IOutboxExecute;
  /**
   * W3C `traceparent` of the span that makes the state change (the request
   * span, `formatTraceparent(trace)` of `@fundusstack/server`); every event
   * `emitEvent` creates in the transaction carries it (policy § 10.7 (3)).
   */
  readonly traceparent?: string;
}

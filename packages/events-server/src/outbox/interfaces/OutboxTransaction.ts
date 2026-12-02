import type { OutboxExecute } from "./OutboxExecute.ts";

/**
 * The caller's open tenant transaction, in which a state change writes its
 * outbox messages, so both commit together (ADR G-0011 §8.2).
 */
export interface OutboxTransaction {
  /** The tenant of the transaction; every message gets it. */
  readonly tenantId: string;
  /** Runs a statement inside that transaction. */
  readonly execute: OutboxExecute;
}

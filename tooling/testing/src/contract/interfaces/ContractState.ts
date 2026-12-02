import type { HttpExchange } from "../../interfaces/HttpExchange.ts";

/**
 * What the contract steps of one scenario keep between steps.
 */
export interface ContractState {
  /** The exchanges of the last sweep over the operations. */
  sweep: HttpExchange[];
  /** The manifest the service serves, once read. */
  manifest?: unknown;
  /** When the current step started, by the clock of the outbox's database. */
  stepStartedAt?: Date;
  /** How many exchanges the scenario had when the current step started. */
  stepExchangeCount?: number;
}

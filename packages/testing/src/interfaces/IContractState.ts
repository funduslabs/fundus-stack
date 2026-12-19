import type { IHttpExchange } from "./IHttpExchange.ts";

/**
 * What the contract steps of one scenario keep between steps. A step
 * replaces it with `writeContractState`.
 */
export interface IContractState {
  /** The exchanges of the last sweep over the operations. */
  readonly sweep: readonly IHttpExchange[];
  /** The manifest the service serves, once read. */
  readonly manifest?: unknown;
  /** When the current step started (epoch milliseconds). */
  readonly stepStartedAt?: number;
  /** How many exchanges the scenario had when the current step started. */
  readonly stepExchangeCount?: number;
  /** How many of the world's `backgroundRequests` a step has checked, oldest first. */
  readonly checkedBackgroundRequestCount?: number;
}

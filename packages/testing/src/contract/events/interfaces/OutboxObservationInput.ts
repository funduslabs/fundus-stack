import type { ContractOutbox } from "../../interfaces/ContractOutbox.ts";

/**
 * What `readOutboxEventTypes` reads: the outbox and when the step began.
 */
export interface OutboxObservationInput {
  /** The service's outbox. */
  readonly outbox: ContractOutbox;
  /** When the step began, by the clock of the test process (epoch milliseconds). */
  readonly since: number;
}

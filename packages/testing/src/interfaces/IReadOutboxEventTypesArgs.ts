import type { IContractOutbox } from "./IContractOutbox.ts";

/**
 * What `readOutboxEventTypes` reads: the outbox and when the step began.
 */
export interface IReadOutboxEventTypesArgs {
  /** The service's outbox. */
  readonly outbox: IContractOutbox;
  /** When the step began, by the clock of the test process (epoch milliseconds). */
  readonly since: number;
}

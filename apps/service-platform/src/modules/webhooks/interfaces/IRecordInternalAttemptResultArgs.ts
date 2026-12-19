import type { IAttemptOutcome } from "./IAttemptOutcome.ts";
import type { IDeliverToInternalSubscriberArgs } from "./IDeliverToInternalSubscriberArgs.ts";

/**
 * An attempt of a delivery to an internal subscriber that ended, to record.
 */
export interface IRecordInternalAttemptResultArgs extends IDeliverToInternalSubscriberArgs {
  /** How the attempt ended. */
  readonly outcome: IAttemptOutcome;
}

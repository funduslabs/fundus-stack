import type { IRealmTransactionStep } from "./IRealmTransactionStep.ts";
import type { ISession } from "./ISession.ts";

/**
 * A session whose user or operator to check.
 */
export interface IIsSessionSubjectActiveArgs extends IRealmTransactionStep {
  /** The session. */
  readonly session: ISession;
}

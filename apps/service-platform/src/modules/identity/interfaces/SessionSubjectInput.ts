import type { RealmTransactionStep } from "./RealmTransactionStep.ts";
import type { Session } from "./Session.ts";

/**
 * A session whose user or operator to check.
 */
export interface SessionSubjectInput extends RealmTransactionStep {
  /** The session. */
  readonly session: Session;
}

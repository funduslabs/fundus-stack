import type { RealmTransactionStep } from "./RealmTransactionStep.ts";
import type { Session } from "./Session.ts";

/**
 * A wrong code entered at `reauthenticate`.
 */
export interface ReauthenticationFailureInput extends RealmTransactionStep {
  /** The session of the request. */
  readonly session: Session;
  /** The member of the request body that held the wrong code. */
  readonly pointer: string;
}

import type { IRealmTransactionStep } from "./IRealmTransactionStep.ts";
import type { ISession } from "./ISession.ts";

/**
 * A wrong code entered at `reauthenticate`.
 */
export interface IRecordReauthenticationFailureArgs extends IRealmTransactionStep {
  /** The session of the request. */
  readonly session: ISession;
  /** The member of the request body that held the wrong code. */
  readonly pointer: string;
}

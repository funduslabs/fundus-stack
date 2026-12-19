import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISession } from "./ISession.ts";

/**
 * A request seen with a session.
 */
export interface ITouchSessionArgs {
  /** The open transaction of the session's realm. */
  readonly transaction: ITenantTransaction;
  /** The session. */
  readonly session: ISession;
  /** When the request arrived. */
  readonly at: Date;
}

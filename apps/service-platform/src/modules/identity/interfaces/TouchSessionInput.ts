import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Session } from "./Session.ts";

/**
 * A request seen with a session.
 */
export interface TouchSessionInput {
  /** The open transaction of the session's realm. */
  readonly transaction: TenantTransaction;
  /** The session. */
  readonly session: Session;
  /** When the request arrived. */
  readonly at: Date;
}

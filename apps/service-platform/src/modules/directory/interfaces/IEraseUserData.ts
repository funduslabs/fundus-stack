import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IPseudonymiseInvitationRowsArgs } from "./IPseudonymiseInvitationRowsArgs.ts";

/**
 * Erases what another module knows about a user being deleted, inside the
 * deletion's transaction. That module depends on the directory, so the
 * route hands its function in.
 */
export interface IEraseUserData {
  (transaction: ITenantTransaction, user: IPseudonymiseInvitationRowsArgs): Promise<void>;
}

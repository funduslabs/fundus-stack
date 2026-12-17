import type { AccessOperations } from "../../../interfaces/AccessOperations.ts";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";

/**
 * The acceptance of an invitation inside the caller's tenant transaction.
 */
export interface AcceptInvitationTokenInput {
  /** The open transaction of the invitation's tenant. */
  readonly transaction: TenantTransaction;
  /** The token from the invitation link. */
  readonly token: string;
  /** Name the new user chose. */
  readonly displayName: string;
  /** The writes of access that the change runs in its transaction, passed in by the route. */
  readonly access: AccessOperations;
}

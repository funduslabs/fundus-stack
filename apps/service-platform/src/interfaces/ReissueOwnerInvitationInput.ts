import type { TenantTransaction } from "../shared/database/interfaces/TenantTransaction.ts";

/**
 * The tenant whose owner invitation to send again, in an open transaction.
 */
export interface ReissueOwnerInvitationInput {
  /** The open transaction of the tenant. */
  readonly transaction: TenantTransaction;
  /** Id of the tenant's built-in owner role. */
  readonly ownerRoleId: string;
}

import type { ITenantTransaction } from "./ITenantTransaction.ts";

/**
 * The tenant whose owner invitation to send again, in an open transaction.
 */
export interface IReissueOwnerInvitationArgs {
  /** The open transaction of the tenant. */
  readonly transaction: ITenantTransaction;
  /** Id of the tenant's built-in owner role. */
  readonly ownerRoleId: string;
}

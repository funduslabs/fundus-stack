import type { ITenantTransaction } from "./ITenantTransaction.ts";
import type { ILinkageEntry } from "./ILinkageEntry.ts";

/**
 * The roles an invitation names, to check before it is stored.
 */
export interface ICheckInvitationRolesArgs {
  /** The open transaction of the request's tenant. */
  readonly transaction: ITenantTransaction;
  /** The entries of `relationships.roles`. */
  readonly entries: readonly ILinkageEntry[];
}

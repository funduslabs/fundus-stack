import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { LinkageEntry } from "../../../interfaces/LinkageEntry.ts";

/**
 * The roles an invitation names, to check before it is stored.
 */
export interface InvitationRolesInput {
  /** The open transaction of the request's tenant. */
  readonly transaction: TenantTransaction;
  /** The entries of `relationships.roles`. */
  readonly entries: readonly LinkageEntry[];
}

import type { ToMany } from "../../../shared/interfaces/ToMany.ts";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";

/**
 * The linkage document of members to add, read inside the transaction.
 */
export interface ResolveTeamMembersInput {
  /** The open transaction. */
  readonly transaction: TenantTransaction;
  /** The validated linkage document. */
  readonly document: ToMany;
}

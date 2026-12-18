import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import type { DeleteRoleInput } from "./DeleteRoleInput.ts";

/**
 * A role to delete inside the transaction of its tenant.
 */
export interface RoleDeletionInput {
  /** The open transaction of the request's tenant. */
  readonly transaction: TenantTransaction;
  /** The role and `If-Match` of the request. */
  readonly deletion: DeleteRoleInput;
}

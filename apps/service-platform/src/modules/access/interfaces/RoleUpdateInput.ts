import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import type { UpdateRoleInput } from "./UpdateRoleInput.ts";

/**
 * A change of a role inside the transaction of its tenant.
 */
export interface RoleUpdateInput {
  /** The open transaction of the request's tenant. */
  readonly transaction: TenantTransaction;
  /** The change from the request document. */
  readonly update: UpdateRoleInput;
}

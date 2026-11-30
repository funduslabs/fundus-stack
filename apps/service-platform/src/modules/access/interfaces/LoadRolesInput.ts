import type { RoleRow } from "./RoleRow.ts";
import type { TransactionInput } from "./TransactionInput.ts";

/**
 * Stored roles to complete with their permissions.
 */
export interface LoadRolesInput extends TransactionInput {
  /** Stored roles, in the order to keep. */
  readonly rows: readonly RoleRow[];
}

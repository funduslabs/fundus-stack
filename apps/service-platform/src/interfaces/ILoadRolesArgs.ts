import type { IRoleRow } from "./IRoleRow.ts";
import type { ITransaction } from "./ITransaction.ts";

/**
 * Stored roles to complete with their permissions.
 */
export interface ILoadRolesArgs extends ITransaction {
  /** Stored roles, in the order to keep. */
  readonly rows: readonly IRoleRow[];
}

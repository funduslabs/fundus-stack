import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { InsertRoleInput } from "../interfaces/InsertRoleInput.ts";
import type { RoleRow } from "../../../interfaces/RoleRow.ts";
import { accessRole } from "../../../tables/accessRole.ts";

/**
 * Stores a role of the transaction's tenant; `undefined` when its name is
 * taken.
 */
export async function insertRole(
  transaction: TenantTransaction,
  input: InsertRoleInput,
): Promise<RoleRow | undefined> {
  const [row] = await transaction.database
    .insert(accessRole)
    .values({ tenantId: transaction.tenantId, ...input })
    .onConflictDoNothing()
    .returning();
  return row;
}

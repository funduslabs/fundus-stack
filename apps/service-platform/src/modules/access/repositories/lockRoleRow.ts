import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { RoleIdInput } from "../interfaces/RoleIdInput.ts";
import type { RoleRow } from "../../../interfaces/RoleRow.ts";
import { accessRole } from "../../../tables/accessRole.ts";

/**
 * Finds a role of the transaction's tenant and locks it until the
 * transaction ends.
 */
export async function lockRoleRow(
  transaction: TenantTransaction,
  input: RoleIdInput,
): Promise<RoleRow | undefined> {
  const [row] = await transaction.database
    .select()
    .from(accessRole)
    .where(and(eq(accessRole.tenantId, transaction.tenantId), eq(accessRole.id, input.roleId)))
    .limit(1)
    .for("update");
  return row;
}

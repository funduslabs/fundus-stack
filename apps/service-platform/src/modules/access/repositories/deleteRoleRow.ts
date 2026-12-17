import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { RoleIdInput } from "../interfaces/RoleIdInput.ts";
import { accessRole } from "../../../tables/accessRole.ts";

/**
 * Deletes a role; its permission rows go with it.
 */
export async function deleteRoleRow(transaction: TenantTransaction, input: RoleIdInput): Promise<void> {
  await transaction.database
    .delete(accessRole)
    .where(and(eq(accessRole.tenantId, transaction.tenantId), eq(accessRole.id, input.roleId)));
}

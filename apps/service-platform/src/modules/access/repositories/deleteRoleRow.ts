import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IRoleId } from "../interfaces/IRoleId.ts";
import { accessRole } from "../../../tables/accessRole.ts";

/**
 * Deletes a role; its permission rows go with it.
 */
export async function deleteRoleRow(transaction: ITenantTransaction, input: IRoleId): Promise<void> {
  await transaction.database
    .delete(accessRole)
    .where(and(eq(accessRole.tenantId, transaction.tenantId), eq(accessRole.id, input.roleId)));
}

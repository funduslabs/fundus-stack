import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IRoleId } from "../interfaces/IRoleId.ts";
import { accessRole } from "../../../tables/accessRole.ts";

/**
 * Deletes a role; its permission rows go with it.
 *
 * @param transaction - The transaction of the tenant that holds the role.
 * @param input - The id of the role to delete; an unknown id deletes nothing.
 */
export async function deleteRoleRow(transaction: ITenantTransaction, input: IRoleId): Promise<void> {
  await transaction.database
    .delete(accessRole)
    .where(and(eq(accessRole.tenantId, transaction.tenantId), eq(accessRole.id, input.roleId)));
}

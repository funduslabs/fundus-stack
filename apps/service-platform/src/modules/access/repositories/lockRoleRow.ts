import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IRoleId } from "../interfaces/IRoleId.ts";
import type { IRoleRow } from "../../../interfaces/IRoleRow.ts";
import { accessRole } from "../../../tables/accessRole.ts";

/**
 * Finds a role of the transaction's tenant and locks it until the
 * transaction ends.
 *
 * @param transaction - The transaction of the tenant that holds the role and the lock.
 * @param input - The id of the role to lock.
 * @returns The locked row, or `undefined` when the tenant has no such role.
 */
export async function lockRoleRow(
  transaction: ITenantTransaction,
  input: IRoleId,
): Promise<IRoleRow | undefined> {
  const [row] = await transaction.database
    .select()
    .from(accessRole)
    .where(and(eq(accessRole.tenantId, transaction.tenantId), eq(accessRole.id, input.roleId)))
    .limit(1)
    .for("update");
  return row;
}

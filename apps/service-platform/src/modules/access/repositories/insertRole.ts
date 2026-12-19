import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IInsertRoleArgs } from "../interfaces/IInsertRoleArgs.ts";
import type { IRoleRow } from "../../../interfaces/IRoleRow.ts";
import { accessRole } from "../../../tables/accessRole.ts";

/**
 * Stores a role of the transaction's tenant; `undefined` when its name is
 * taken.
 *
 * @param transaction - The transaction of the tenant that gets the role.
 * @param input - The columns of the new role except its tenant.
 * @returns The inserted row, or `undefined` when the name is taken.
 */
export async function insertRole(
  transaction: ITenantTransaction,
  input: IInsertRoleArgs,
): Promise<IRoleRow | undefined> {
  const [row] = await transaction.database
    .insert(accessRole)
    .values({ tenantId: transaction.tenantId, ...input })
    .onConflictDoNothing()
    .returning();
  return row;
}

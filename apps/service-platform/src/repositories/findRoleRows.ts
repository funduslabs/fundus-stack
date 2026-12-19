import { and, eq, inArray } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import type { IRoleIds } from "../interfaces/IRoleIds.ts";
import type { IRoleRow } from "../interfaces/IRoleRow.ts";
import { accessRole } from "../tables/accessRole.ts";

/**
 * Of the given ids, the roles of the transaction's tenant.
 */
export async function findRoleRows(transaction: ITenantTransaction, input: IRoleIds): Promise<IRoleRow[]> {
  if (input.roleIds.length === 0) return [];
  return transaction.database
    .select()
    .from(accessRole)
    .where(and(eq(accessRole.tenantId, transaction.tenantId), inArray(accessRole.id, [...input.roleIds])));
}

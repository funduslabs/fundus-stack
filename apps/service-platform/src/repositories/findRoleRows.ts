import { and, eq, inArray } from "drizzle-orm";
import type { TenantTransaction } from "../shared/database/interfaces/TenantTransaction.ts";
import type { RoleIdsInput } from "../interfaces/RoleIdsInput.ts";
import type { RoleRow } from "../interfaces/RoleRow.ts";
import { accessRole } from "../tables/accessRole.ts";

/**
 * Of the given ids, the roles of the transaction's tenant.
 */
export async function findRoleRows(transaction: TenantTransaction, input: RoleIdsInput): Promise<RoleRow[]> {
  if (input.roleIds.length === 0) return [];
  return transaction.database
    .select()
    .from(accessRole)
    .where(and(eq(accessRole.tenantId, transaction.tenantId), inArray(accessRole.id, [...input.roleIds])));
}

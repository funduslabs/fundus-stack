import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../shared/database/interfaces/TenantTransaction.ts";
import type { BuiltInRoleInput } from "../interfaces/BuiltInRoleInput.ts";
import type { RoleRow } from "../interfaces/RoleRow.ts";
import { accessRole } from "../tables/accessRole.ts";

/**
 * The built-in role of the transaction's tenant with this name.
 */
export async function findBuiltInRole(
  transaction: TenantTransaction,
  input: BuiltInRoleInput,
): Promise<RoleRow | undefined> {
  const [row] = await transaction.database
    .select()
    .from(accessRole)
    .where(and(eq(accessRole.tenantId, transaction.tenantId), eq(accessRole.builtIn, input.builtIn)))
    .limit(1);
  return row;
}

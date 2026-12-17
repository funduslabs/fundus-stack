import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { RoleNameInput } from "../interfaces/RoleNameInput.ts";
import { accessRole } from "../../../tables/accessRole.ts";

/**
 * The id of the role of the transaction's tenant with this name.
 */
export async function findRoleIdByName(
  transaction: TenantTransaction,
  input: RoleNameInput,
): Promise<string | undefined> {
  const [row] = await transaction.database
    .select({ id: accessRole.id })
    .from(accessRole)
    .where(and(eq(accessRole.tenantId, transaction.tenantId), eq(accessRole.name, input.name)))
    .limit(1);
  return row?.id;
}

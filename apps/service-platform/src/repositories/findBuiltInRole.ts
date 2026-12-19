import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import type { IFindBuiltInRoleArgs } from "../interfaces/IFindBuiltInRoleArgs.ts";
import type { IRoleRow } from "../interfaces/IRoleRow.ts";
import { accessRole } from "../tables/accessRole.ts";

/**
 * The built-in role of the transaction's tenant with this name.
 *
 * @param transaction - The tenant transaction the role is read in.
 * @param input - The name of the built-in role.
 * @returns The role's row, or `undefined` when the tenant has no such role.
 */
export async function findBuiltInRole(
  transaction: ITenantTransaction,
  input: IFindBuiltInRoleArgs,
): Promise<IRoleRow | undefined> {
  const [row] = await transaction.database
    .select()
    .from(accessRole)
    .where(and(eq(accessRole.tenantId, transaction.tenantId), eq(accessRole.builtIn, input.builtIn)))
    .limit(1);
  return row;
}

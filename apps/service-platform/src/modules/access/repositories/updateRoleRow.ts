import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IRoleRow } from "../../../interfaces/IRoleRow.ts";
import type { IUpdateRoleRowArgs } from "../interfaces/IUpdateRoleRowArgs.ts";
import { accessRole } from "../../../tables/accessRole.ts";

/**
 * Writes changed attributes of a role and sets `updatedAt`.
 *
 * @param transaction - The transaction of the tenant that holds the role.
 * @param input - The role and its new name and description; an absent one stays as it is.
 * @returns The changed row, or `undefined` when the tenant has no such role.
 */
export async function updateRoleRow(
  transaction: ITenantTransaction,
  input: IUpdateRoleRowArgs,
): Promise<IRoleRow | undefined> {
  const [row] = await transaction.database
    .update(accessRole)
    .set({
      ...(input.name === undefined ? {} : { name: input.name }),
      ...(input.description === undefined ? {} : { description: input.description }),
      updatedAt: new Date(),
    })
    .where(and(eq(accessRole.tenantId, transaction.tenantId), eq(accessRole.id, input.roleId)))
    .returning();
  return row;
}

import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IRoleRow } from "../../../interfaces/IRoleRow.ts";
import type { IUpdateRoleRowArgs } from "../interfaces/IUpdateRoleRowArgs.ts";
import { accessRole } from "../../../tables/accessRole.ts";

/**
 * Writes changed attributes of a role and sets `updatedAt`.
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

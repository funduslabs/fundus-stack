import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { RoleRow } from "../../../interfaces/RoleRow.ts";
import type { UpdateRoleRowInput } from "../interfaces/UpdateRoleRowInput.ts";
import { accessRole } from "../../../tables/accessRole.ts";

/**
 * Writes changed attributes of a role and sets `updatedAt`.
 */
export async function updateRoleRow(
  transaction: TenantTransaction,
  input: UpdateRoleRowInput,
): Promise<RoleRow | undefined> {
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

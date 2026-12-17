import { and, eq, inArray } from "drizzle-orm";
import type { TenantTransaction } from "../shared/database/interfaces/TenantTransaction.ts";
import type { RoleIdsInput } from "../interfaces/RoleIdsInput.ts";
import { accessAssignment } from "../tables/accessAssignment.ts";

/**
 * The ids of the users any of these roles is assigned to directly.
 */
export async function findUserIdsWithRoles(
  transaction: TenantTransaction,
  input: RoleIdsInput,
): Promise<string[]> {
  if (input.roleIds.length === 0) return [];
  const rows = await transaction.database
    .selectDistinct({ id: accessAssignment.subjectId })
    .from(accessAssignment)
    .where(
      and(
        eq(accessAssignment.tenantId, transaction.tenantId),
        eq(accessAssignment.kind, "role"),
        eq(accessAssignment.subjectType, "user"),
        inArray(accessAssignment.targetId, [...input.roleIds]),
      ),
    );
  return rows.map((row) => row.id);
}

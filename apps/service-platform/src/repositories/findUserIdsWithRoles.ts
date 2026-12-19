import { and, eq, inArray } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import type { IRoleIds } from "../interfaces/IRoleIds.ts";
import { accessAssignment } from "../tables/accessAssignment.ts";

/**
 * The ids of the users any of these roles is assigned to directly.
 *
 * @param transaction - The tenant transaction the assignments are read in.
 * @param input - The ids of the roles; none queries nothing.
 * @returns The distinct user ids, empty when no user holds any of the roles directly.
 */
export async function findUserIdsWithRoles(
  transaction: ITenantTransaction,
  input: IRoleIds,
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

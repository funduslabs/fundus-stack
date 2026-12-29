import { and, count, eq, inArray } from "drizzle-orm";
import type { IAssigneeCounts } from "../../../interfaces/IAssigneeCounts.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { accessAssignment } from "../../../tables/accessAssignment.ts";
import type { ICountRoleAssigneesArgs } from "../interfaces/ICountRoleAssigneesArgs.ts";

/**
 * Counts who holds roles of the transaction's tenant directly, by kind.
 *
 * @param transaction - The transaction of the tenant.
 * @param input - The roles.
 * @returns The counts by role id, without the roles that nobody holds.
 */
export async function countRoleAssignees(
  transaction: ITenantTransaction,
  input: ICountRoleAssigneesArgs,
): Promise<ReadonlyMap<string, IAssigneeCounts>> {
  const counts = new Map<string, IAssigneeCounts>();
  if (input.roleIds.length === 0) return counts;
  const rows = await transaction.database
    .select({ roleId: accessAssignment.targetId, type: accessAssignment.subjectType, total: count() })
    .from(accessAssignment)
    .where(
      and(
        eq(accessAssignment.tenantId, transaction.tenantId),
        eq(accessAssignment.kind, "role"),
        inArray(accessAssignment.targetId, [...input.roleIds]),
      ),
    )
    .groupBy(accessAssignment.targetId, accessAssignment.subjectType);
  for (const { roleId, type, total } of rows) {
    const found = counts.get(roleId) ?? { users: 0, teams: 0, serviceAccounts: 0 };
    counts.set(roleId, {
      users: type === "user" ? total : found.users,
      teams: type === "team" ? total : found.teams,
      serviceAccounts: type === "service_account" ? total : found.serviceAccounts,
    });
  }
  return counts;
}

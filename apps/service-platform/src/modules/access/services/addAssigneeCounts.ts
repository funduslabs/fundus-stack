import type { IRole } from "../../../interfaces/IRole.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { countRoleAssignees } from "../repositories/countRoleAssignees.ts";

/**
 * Completes roles with how many principals hold them directly; the built-in
 * `member` stays without, since every active user holds it.
 *
 * @param transaction - The transaction of the tenant.
 * @param roles - The roles.
 * @returns The roles, in the same order.
 */
export async function addAssigneeCounts(
  transaction: ITenantTransaction,
  roles: readonly IRole[],
): Promise<IRole[]> {
  const counts = await countRoleAssignees(transaction, { roleIds: roles.map((role) => role.id) });
  return roles.map((role) =>
    role.builtIn === "member"
      ? role
      : { ...role, assigneeCounts: counts.get(role.id) ?? { users: 0, teams: 0, serviceAccounts: 0 } },
  );
}

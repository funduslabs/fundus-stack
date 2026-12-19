import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ITeamMember } from "../interfaces/ITeamMember.ts";
import type { ITeamMembersRows } from "../interfaces/ITeamMembersRows.ts";
import { directoryTeamMember } from "../tables/directoryTeamMember.ts";

/**
 * Adds members to a team and returns those that were not members yet.
 */
export async function insertTeamMembers(
  transaction: ITenantTransaction,
  input: ITeamMembersRows,
): Promise<ITeamMember[]> {
  if (input.members.length === 0) return [];
  return transaction.database
    .insert(directoryTeamMember)
    .values(
      input.members.map((member) => ({ tenantId: transaction.tenantId, teamId: input.teamId, ...member })),
    )
    .onConflictDoNothing()
    .returning();
}

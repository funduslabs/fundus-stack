import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ITeamMember } from "../interfaces/ITeamMember.ts";
import type { ITeamMembersRows } from "../interfaces/ITeamMembersRows.ts";
import { directoryTeamMember } from "../tables/directoryTeamMember.ts";

/**
 * Adds members to a team and returns those that were not members yet.
 *
 * @param transaction - The transaction of the team's tenant.
 * @param input - The id of the team and the users and service accounts to add.
 * @returns The inserted membership rows; members already in the team are left out.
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

import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { TeamMember } from "../interfaces/TeamMember.ts";
import type { TeamMembersRowsInput } from "../interfaces/TeamMembersRowsInput.ts";
import { directoryTeamMember } from "../tables/directoryTeamMember.ts";

/**
 * Adds members to a team and returns those that were not members yet.
 */
export async function insertTeamMembers(
  transaction: TenantTransaction,
  input: TeamMembersRowsInput,
): Promise<TeamMember[]> {
  if (input.members.length === 0) return [];
  return transaction.database
    .insert(directoryTeamMember)
    .values(
      input.members.map((member) => ({ tenantId: transaction.tenantId, teamId: input.teamId, ...member })),
    )
    .onConflictDoNothing()
    .returning();
}

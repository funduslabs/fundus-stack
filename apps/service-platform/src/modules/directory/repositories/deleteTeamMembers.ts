import { and, eq, or } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { TeamMember } from "../interfaces/TeamMember.ts";
import type { TeamMembersRowsInput } from "../interfaces/TeamMembersRowsInput.ts";
import { directoryTeamMember } from "../tables/directoryTeamMember.ts";

/**
 * Removes members from a team and returns those that were members.
 */
export async function deleteTeamMembers(
  transaction: TenantTransaction,
  input: TeamMembersRowsInput,
): Promise<TeamMember[]> {
  if (input.members.length === 0) return [];
  return transaction.database
    .delete(directoryTeamMember)
    .where(
      and(
        eq(directoryTeamMember.tenantId, transaction.tenantId),
        eq(directoryTeamMember.teamId, input.teamId),
        or(
          ...input.members.map((member) =>
            and(
              eq(directoryTeamMember.memberType, member.memberType),
              eq(directoryTeamMember.memberId, member.memberId),
            ),
          ),
        ),
      ),
    )
    .returning();
}

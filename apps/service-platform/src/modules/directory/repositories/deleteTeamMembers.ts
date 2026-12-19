import { and, eq, or } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ITeamMember } from "../interfaces/ITeamMember.ts";
import type { ITeamMembersRows } from "../interfaces/ITeamMembersRows.ts";
import { directoryTeamMember } from "../tables/directoryTeamMember.ts";

/**
 * Removes members from a team and returns those that were members.
 *
 * @param transaction - The transaction of the team's tenant.
 * @param input - The id of the team and the users and service accounts to remove.
 * @returns The deleted membership rows; members that were not in the team are left out.
 */
export async function deleteTeamMembers(
  transaction: ITenantTransaction,
  input: ITeamMembersRows,
): Promise<ITeamMember[]> {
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

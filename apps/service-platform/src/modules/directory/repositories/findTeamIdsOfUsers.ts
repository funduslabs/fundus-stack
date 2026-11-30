import { and, asc, eq, inArray } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { UserIdsInput } from "../interfaces/UserIdsInput.ts";
import { directoryTeamMember } from "../tables/directoryTeamMember.ts";

/**
 * The teams each user is a direct member of, by user id.
 */
export async function findTeamIdsOfUsers(
  transaction: TenantTransaction,
  input: UserIdsInput,
): Promise<Map<string, string[]>> {
  const byUser = new Map<string, string[]>();
  if (input.userIds.length === 0) return byUser;
  const rows = await transaction.database
    .select({ userId: directoryTeamMember.memberId, teamId: directoryTeamMember.teamId })
    .from(directoryTeamMember)
    .where(
      and(
        eq(directoryTeamMember.tenantId, transaction.tenantId),
        eq(directoryTeamMember.memberType, "user"),
        inArray(directoryTeamMember.memberId, [...input.userIds]),
      ),
    )
    .orderBy(asc(directoryTeamMember.teamId));
  for (const row of rows) byUser.set(row.userId, [...(byUser.get(row.userId) ?? []), row.teamId]);
  return byUser;
}

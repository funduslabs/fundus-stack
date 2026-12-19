import { and, asc, eq, inArray } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IFindTeamIdsOfMembersArgs } from "../interfaces/IFindTeamIdsOfMembersArgs.ts";
import { directoryTeamMember } from "../tables/directoryTeamMember.ts";

/**
 * The teams each user or service account is a direct member of, by its id.
 */
export async function findTeamIdsOfMembers(
  transaction: ITenantTransaction,
  input: IFindTeamIdsOfMembersArgs,
): Promise<Map<string, string[]>> {
  const byMember = new Map<string, string[]>();
  if (input.memberIds.length === 0) return byMember;
  const rows = await transaction.database
    .select({ memberId: directoryTeamMember.memberId, teamId: directoryTeamMember.teamId })
    .from(directoryTeamMember)
    .where(
      and(
        eq(directoryTeamMember.tenantId, transaction.tenantId),
        eq(directoryTeamMember.memberType, input.memberType),
        inArray(directoryTeamMember.memberId, [...input.memberIds]),
      ),
    )
    .orderBy(asc(directoryTeamMember.teamId));
  for (const row of rows) byMember.set(row.memberId, [...(byMember.get(row.memberId) ?? []), row.teamId]);
  return byMember;
}

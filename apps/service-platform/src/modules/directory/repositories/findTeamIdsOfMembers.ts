import { and, asc, eq, inArray } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { MemberIdsInput } from "../interfaces/MemberIdsInput.ts";
import { directoryTeamMember } from "../tables/directoryTeamMember.ts";

/**
 * The teams each user or service account is a direct member of, by its id.
 */
export async function findTeamIdsOfMembers(
  transaction: TenantTransaction,
  input: MemberIdsInput,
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

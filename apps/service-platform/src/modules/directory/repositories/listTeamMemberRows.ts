import { and, asc, desc, eq, sql, type SQL } from "drizzle-orm";
import { keysetCondition } from "../../../shared/database/keysetCondition.ts";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { TeamMember } from "../interfaces/TeamMember.ts";
import type { TeamMemberListQuery } from "../interfaces/TeamMemberListQuery.ts";
import { directoryTeamMember } from "../tables/directoryTeamMember.ts";

/** The order of members: by kind and id, written `user:<id>`, the cursor value. */
const MEMBER_KEY: SQL = sql`${directoryTeamMember.memberType} || ':' || ${directoryTeamMember.memberId}`;

/**
 * Reads the members of a team in the order of their kind and id, starting
 * after the cursor (keyset pagination).
 */
export async function listTeamMemberRows(
  transaction: TenantTransaction,
  input: TeamMemberListQuery,
): Promise<TeamMember[]> {
  const after =
    input.cursor === undefined
      ? undefined
      : keysetCondition(
          input.sort.map((field, index) => ({
            column: MEMBER_KEY,
            direction: field.direction,
            value: input.cursor?.[index],
          })),
        );
  return transaction.database
    .select()
    .from(directoryTeamMember)
    .where(
      and(
        eq(directoryTeamMember.tenantId, transaction.tenantId),
        eq(directoryTeamMember.teamId, input.teamId),
        after,
      ),
    )
    .orderBy(...input.sort.map((field) => (field.direction === "ascending" ? asc : desc)(MEMBER_KEY)))
    .limit(input.limit);
}

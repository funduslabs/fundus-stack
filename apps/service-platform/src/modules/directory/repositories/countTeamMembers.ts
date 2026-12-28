import { and, count, eq, inArray } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ITeamIds } from "../interfaces/ITeamIds.ts";
import { directoryTeamMember } from "../tables/directoryTeamMember.ts";

/**
 * Counts the direct members of teams, users and service accounts together.
 *
 * @param transaction - The transaction whose tenant owns the teams.
 * @param input - The teams; none queries nothing.
 * @returns The counts by team id, without the teams that have no members.
 */
export async function countTeamMembers(
  transaction: ITenantTransaction,
  input: ITeamIds,
): Promise<ReadonlyMap<string, number>> {
  if (input.teamIds.length === 0) return new Map();
  const rows = await transaction.database
    .select({ teamId: directoryTeamMember.teamId, total: count() })
    .from(directoryTeamMember)
    .where(
      and(
        eq(directoryTeamMember.tenantId, transaction.tenantId),
        inArray(directoryTeamMember.teamId, [...input.teamIds]),
      ),
    )
    .groupBy(directoryTeamMember.teamId);
  return new Map(rows.map((row) => [row.teamId, row.total]));
}

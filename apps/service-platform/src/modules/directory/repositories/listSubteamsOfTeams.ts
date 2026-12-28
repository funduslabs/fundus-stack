import { and, eq, inArray } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISubteam } from "../interfaces/ISubteam.ts";
import type { ITeamIds } from "../interfaces/ITeamIds.ts";
import { directoryTeam } from "../tables/directoryTeam.ts";

/**
 * Lists the direct subteams of several teams.
 *
 * @param transaction - The transaction whose tenant owns the teams.
 * @param input - The parent teams; none queries nothing.
 * @returns The subteams with the ids of their parents.
 */
export async function listSubteamsOfTeams(
  transaction: ITenantTransaction,
  input: ITeamIds,
): Promise<ISubteam[]> {
  if (input.teamIds.length === 0) return [];
  return transaction.database
    .select({ id: directoryTeam.id, parentId: directoryTeam.parentId })
    .from(directoryTeam)
    .where(
      and(
        eq(directoryTeam.tenantId, transaction.tenantId),
        inArray(directoryTeam.parentId, [...input.teamIds]),
      ),
    );
}

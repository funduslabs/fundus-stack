import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ITeamId } from "../interfaces/ITeamId.ts";
import { directoryTeam } from "../tables/directoryTeam.ts";

/**
 * Lists the ids of the direct subteams of a team.
 *
 * @param transaction - The transaction whose tenant owns the team.
 * @param input - The id of the parent team.
 * @returns The ids of the teams whose parent it is; empty when it has none.
 */
export async function listSubteamIds(transaction: ITenantTransaction, input: ITeamId): Promise<string[]> {
  const rows = await transaction.database
    .select({ id: directoryTeam.id })
    .from(directoryTeam)
    .where(and(eq(directoryTeam.tenantId, transaction.tenantId), eq(directoryTeam.parentId, input.teamId)));
  return rows.map((row) => row.id);
}

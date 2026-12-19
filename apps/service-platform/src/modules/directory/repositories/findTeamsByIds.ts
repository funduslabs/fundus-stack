import { and, asc, eq, inArray } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ITeam } from "../interfaces/ITeam.ts";
import type { ITeamIds } from "../interfaces/ITeamIds.ts";
import { directoryTeam } from "../tables/directoryTeam.ts";

/**
 * The teams of the transaction's tenant with these ids, by id.
 *
 * @param transaction - The transaction whose tenant is searched.
 * @param input - The ids of the teams to load.
 * @returns The teams that exist, sorted by id.
 */
export async function findTeamsByIds(transaction: ITenantTransaction, input: ITeamIds): Promise<ITeam[]> {
  if (input.teamIds.length === 0) return [];
  return transaction.database
    .select()
    .from(directoryTeam)
    .where(
      and(eq(directoryTeam.tenantId, transaction.tenantId), inArray(directoryTeam.id, [...input.teamIds])),
    )
    .orderBy(asc(directoryTeam.id));
}

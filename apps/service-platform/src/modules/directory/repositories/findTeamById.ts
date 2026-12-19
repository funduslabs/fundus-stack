import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ITeam } from "../interfaces/ITeam.ts";
import type { ITeamId } from "../interfaces/ITeamId.ts";
import { directoryTeam } from "../tables/directoryTeam.ts";

/**
 * Finds a team of the transaction's tenant by id.
 *
 * @param transaction - The transaction whose tenant is searched.
 * @param input - The id of the team.
 * @returns The team, or `undefined` when the tenant has none with that id.
 */
export async function findTeamById(
  transaction: ITenantTransaction,
  input: ITeamId,
): Promise<ITeam | undefined> {
  const [team] = await transaction.database
    .select()
    .from(directoryTeam)
    .where(and(eq(directoryTeam.tenantId, transaction.tenantId), eq(directoryTeam.id, input.teamId)))
    .limit(1);
  return team;
}

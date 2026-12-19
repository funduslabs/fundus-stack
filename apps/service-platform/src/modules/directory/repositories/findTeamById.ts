import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ITeam } from "../interfaces/ITeam.ts";
import type { ITeamId } from "../interfaces/ITeamId.ts";
import { directoryTeam } from "../tables/directoryTeam.ts";

/**
 * Finds a team of the transaction's tenant by id.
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

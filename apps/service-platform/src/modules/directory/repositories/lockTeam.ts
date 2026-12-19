import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ITeam } from "../interfaces/ITeam.ts";
import type { ITeamId } from "../interfaces/ITeamId.ts";
import { directoryTeam } from "../tables/directoryTeam.ts";

/**
 * Finds a team of the transaction's tenant and locks it until the
 * transaction ends, so a change compares and writes the same version.
 *
 * @param transaction - The transaction that holds the lock.
 * @param input - The id of the team.
 * @returns The locked team, or `undefined` when the tenant has none with that id.
 */
export async function lockTeam(transaction: ITenantTransaction, input: ITeamId): Promise<ITeam | undefined> {
  const [team] = await transaction.database
    .select()
    .from(directoryTeam)
    .where(and(eq(directoryTeam.tenantId, transaction.tenantId), eq(directoryTeam.id, input.teamId)))
    .limit(1)
    .for("update");
  return team;
}

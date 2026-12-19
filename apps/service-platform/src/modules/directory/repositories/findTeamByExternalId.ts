import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IExternalId } from "../interfaces/IExternalId.ts";
import type { ITeam } from "../interfaces/ITeam.ts";
import { directoryTeam } from "../tables/directoryTeam.ts";

/**
 * Finds the team of the transaction's tenant with an external id.
 *
 * @param transaction - The transaction whose tenant is searched.
 * @param input - The id the team has in an outside system, such as a SCIM client.
 * @returns The team, or `undefined` when none has that external id.
 */
export async function findTeamByExternalId(
  transaction: ITenantTransaction,
  input: IExternalId,
): Promise<ITeam | undefined> {
  const [team] = await transaction.database
    .select()
    .from(directoryTeam)
    .where(
      and(eq(directoryTeam.tenantId, transaction.tenantId), eq(directoryTeam.externalId, input.externalId)),
    )
    .limit(1);
  return team;
}

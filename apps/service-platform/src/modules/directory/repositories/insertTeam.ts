import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { INewTeam } from "../interfaces/INewTeam.ts";
import type { ITeam } from "../interfaces/ITeam.ts";
import { directoryTeam } from "../tables/directoryTeam.ts";

/**
 * Inserts a team into the transaction's tenant; `undefined` when another
 * team has its `externalId`.
 *
 * @param transaction - The transaction of the tenant that gets the team.
 * @param input - The columns of the new team, without the tenant.
 * @returns The inserted team, or `undefined` on an `externalId` conflict.
 */
export async function insertTeam(
  transaction: ITenantTransaction,
  input: INewTeam,
): Promise<ITeam | undefined> {
  const [team] = await transaction.database
    .insert(directoryTeam)
    .values({ ...input, tenantId: transaction.tenantId })
    .onConflictDoNothing()
    .returning();
  return team;
}

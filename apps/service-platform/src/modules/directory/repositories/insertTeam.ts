import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { NewTeam } from "../interfaces/NewTeam.ts";
import type { Team } from "../interfaces/Team.ts";
import { directoryTeam } from "../tables/directoryTeam.ts";

/**
 * Inserts a team into the transaction's tenant; `undefined` when another
 * team has its `externalId`.
 */
export async function insertTeam(transaction: TenantTransaction, input: NewTeam): Promise<Team | undefined> {
  const [team] = await transaction.database
    .insert(directoryTeam)
    .values({ ...input, tenantId: transaction.tenantId })
    .onConflictDoNothing()
    .returning();
  return team;
}

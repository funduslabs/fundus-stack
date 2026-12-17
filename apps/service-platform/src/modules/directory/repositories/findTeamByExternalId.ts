import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { ExternalIdInput } from "../interfaces/ExternalIdInput.ts";
import type { Team } from "../interfaces/Team.ts";
import { directoryTeam } from "../tables/directoryTeam.ts";

/**
 * Finds the team of the transaction's tenant with an external id.
 */
export async function findTeamByExternalId(
  transaction: TenantTransaction,
  input: ExternalIdInput,
): Promise<Team | undefined> {
  const [team] = await transaction.database
    .select()
    .from(directoryTeam)
    .where(
      and(eq(directoryTeam.tenantId, transaction.tenantId), eq(directoryTeam.externalId, input.externalId)),
    )
    .limit(1);
  return team;
}

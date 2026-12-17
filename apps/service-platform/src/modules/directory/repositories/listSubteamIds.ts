import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { TeamIdInput } from "../interfaces/TeamIdInput.ts";
import { directoryTeam } from "../tables/directoryTeam.ts";

/**
 * Lists the ids of the direct subteams of a team.
 */
export async function listSubteamIds(transaction: TenantTransaction, input: TeamIdInput): Promise<string[]> {
  const rows = await transaction.database
    .select({ id: directoryTeam.id })
    .from(directoryTeam)
    .where(and(eq(directoryTeam.tenantId, transaction.tenantId), eq(directoryTeam.parentId, input.teamId)));
  return rows.map((row) => row.id);
}

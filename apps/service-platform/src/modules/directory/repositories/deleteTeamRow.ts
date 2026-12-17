import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { TeamIdInput } from "../interfaces/TeamIdInput.ts";
import { directoryTeam } from "../tables/directoryTeam.ts";

/**
 * Deletes a team; its member rows go with it (`on delete cascade`).
 */
export async function deleteTeamRow(transaction: TenantTransaction, input: TeamIdInput): Promise<void> {
  await transaction.database
    .delete(directoryTeam)
    .where(and(eq(directoryTeam.tenantId, transaction.tenantId), eq(directoryTeam.id, input.teamId)));
}

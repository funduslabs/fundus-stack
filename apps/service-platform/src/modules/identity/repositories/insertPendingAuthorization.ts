import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { NewPendingAuthorization } from "../interfaces/NewPendingAuthorization.ts";
import type { PendingAuthorization } from "../interfaces/PendingAuthorization.ts";
import { oauthAuthorization } from "../tables/oauthAuthorization.ts";

/**
 * Inserts a pending authorization into the transaction's tenant.
 */
export async function insertPendingAuthorization(
  transaction: TenantTransaction,
  input: NewPendingAuthorization,
): Promise<PendingAuthorization> {
  const [authorization] = await transaction.database
    .insert(oauthAuthorization)
    .values({ tenantId: transaction.tenantId, ...input })
    .returning();
  if (authorization === undefined) throw new Error("The authorization was not inserted.");
  return authorization;
}

import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Grant } from "../interfaces/Grant.ts";
import type { NewGrant } from "../interfaces/NewGrant.ts";
import { oauthGrant } from "../tables/oauthGrant.ts";

/**
 * Inserts a grant into the transaction's tenant.
 */
export async function insertGrant(transaction: TenantTransaction, input: NewGrant): Promise<Grant> {
  const [grant] = await transaction.database
    .insert(oauthGrant)
    .values({ tenantId: transaction.tenantId, ...input })
    .returning();
  if (grant === undefined) throw new Error("The grant was not inserted.");
  return grant;
}

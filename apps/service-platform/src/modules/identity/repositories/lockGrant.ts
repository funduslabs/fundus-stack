import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Grant } from "../interfaces/Grant.ts";
import type { GrantIdInput } from "../interfaces/GrantIdInput.ts";
import { oauthGrant } from "../tables/oauthGrant.ts";

/**
 * Reads a grant of the transaction's tenant and locks it until the end of
 * the transaction.
 */
export async function lockGrant(
  transaction: TenantTransaction,
  input: GrantIdInput,
): Promise<Grant | undefined> {
  const [grant] = await transaction.database
    .select()
    .from(oauthGrant)
    .where(and(eq(oauthGrant.tenantId, transaction.tenantId), eq(oauthGrant.id, input.grantId)))
    .for("update")
    .limit(1);
  return grant;
}

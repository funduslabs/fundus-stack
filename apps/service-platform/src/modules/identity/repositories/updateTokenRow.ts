import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { TokenChangesInput } from "../interfaces/TokenChangesInput.ts";
import { oauthToken } from "../tables/oauthToken.ts";

/**
 * Marks a token as rotated or revoked.
 */
export async function updateTokenRow(
  transaction: TenantTransaction,
  input: TokenChangesInput,
): Promise<void> {
  await transaction.database
    .update(oauthToken)
    .set(input.changes)
    .where(and(eq(oauthToken.tenantId, transaction.tenantId), eq(oauthToken.id, input.tokenId)));
}

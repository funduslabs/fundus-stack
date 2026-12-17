import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { HashInput } from "../interfaces/HashInput.ts";
import type { OAuthToken } from "../interfaces/OAuthToken.ts";
import { oauthToken } from "../tables/oauthToken.ts";

/**
 * Finds an access or refresh token of the transaction's tenant by its hash
 * and locks it until the end of the transaction.
 */
export async function lockTokenByHash(
  transaction: TenantTransaction,
  input: HashInput,
): Promise<OAuthToken | undefined> {
  const [token] = await transaction.database
    .select()
    .from(oauthToken)
    .where(and(eq(oauthToken.tenantId, transaction.tenantId), eq(oauthToken.tokenHash, input.hash)))
    .for("update")
    .limit(1);
  return token;
}

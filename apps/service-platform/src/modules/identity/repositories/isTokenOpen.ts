import { and, eq, gt, isNull, or } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { OpenTokenInput } from "../interfaces/OpenTokenInput.ts";
import { identityToken } from "../tables/identityToken.ts";

/**
 * Whether a personal access token or API token of the transaction's tenant
 * exists and is neither revoked nor expired at the given time.
 */
export async function isTokenOpen(transaction: TenantTransaction, input: OpenTokenInput): Promise<boolean> {
  const [token] = await transaction.database
    .select({ id: identityToken.id })
    .from(identityToken)
    .where(
      and(
        eq(identityToken.tenantId, transaction.tenantId),
        eq(identityToken.id, input.tokenId),
        isNull(identityToken.revokedAt),
        or(isNull(identityToken.expiresAt), gt(identityToken.expiresAt, input.at)),
      ),
    )
    .limit(1);
  return token !== undefined;
}

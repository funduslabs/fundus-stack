import { and, eq, gt, isNull, or } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { Token } from "../interfaces/Token.ts";
import type { TokenHashInput } from "../interfaces/TokenHashInput.ts";
import { identityToken } from "../tables/identityToken.ts";

/**
 * Finds the token of a bearer value in the transaction's tenant, unless it
 * was revoked or expired.
 */
export async function findActiveTokenByHash(
  transaction: TenantTransaction,
  input: TokenHashInput,
): Promise<Token | undefined> {
  const [token] = await transaction.database
    .select()
    .from(identityToken)
    .where(
      and(
        eq(identityToken.tenantId, transaction.tenantId),
        eq(identityToken.tokenHash, input.tokenHash),
        isNull(identityToken.revokedAt),
        or(isNull(identityToken.expiresAt), gt(identityToken.expiresAt, input.at)),
      ),
    )
    .limit(1);
  return token;
}

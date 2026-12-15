import { and, eq, isNull, lte } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { OpenOfTenantInput } from "../interfaces/OpenOfTenantInput.ts";
import type { Token } from "../interfaces/Token.ts";
import { identityToken } from "../tables/identityToken.ts";

/**
 * Finds the tokens of the transaction's tenant that are not revoked and
 * were created up to a moment, and locks them until the transaction ends.
 */
export async function lockOpenTokensOfTenant(
  transaction: TenantTransaction,
  input: OpenOfTenantInput,
): Promise<Token[]> {
  return transaction.database
    .select()
    .from(identityToken)
    .where(
      and(
        eq(identityToken.tenantId, transaction.tenantId),
        isNull(identityToken.revokedAt),
        lte(identityToken.createdAt, input.createdUntil),
      ),
    )
    .for("update");
}

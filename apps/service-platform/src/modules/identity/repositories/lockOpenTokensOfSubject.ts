import { and, eq, isNull, lte } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { OpenTokensInput } from "../interfaces/OpenTokensInput.ts";
import type { Token } from "../interfaces/Token.ts";
import { identityToken } from "../tables/identityToken.ts";

/**
 * Finds the tokens of a user or service account that are not revoked and
 * were created up to a moment, and locks them until the transaction ends.
 */
export async function lockOpenTokensOfSubject(
  transaction: TenantTransaction,
  input: OpenTokensInput,
): Promise<Token[]> {
  return transaction.database
    .select()
    .from(identityToken)
    .where(
      and(
        eq(identityToken.tenantId, transaction.tenantId),
        eq(identityToken.subjectId, input.subjectId),
        isNull(identityToken.revokedAt),
        lte(identityToken.createdAt, input.createdUntil),
      ),
    )
    .for("update");
}

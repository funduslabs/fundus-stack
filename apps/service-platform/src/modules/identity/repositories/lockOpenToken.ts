import { and, eq, isNull } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { SubjectTokenInput } from "../interfaces/SubjectTokenInput.ts";
import type { Token } from "../interfaces/Token.ts";
import { identityToken } from "../tables/identityToken.ts";

/**
 * Finds a token of a user or service account that is not revoked and locks
 * it until the transaction ends.
 */
export async function lockOpenToken(
  transaction: TenantTransaction,
  input: SubjectTokenInput,
): Promise<Token | undefined> {
  const [token] = await transaction.database
    .select()
    .from(identityToken)
    .where(
      and(
        eq(identityToken.tenantId, transaction.tenantId),
        eq(identityToken.id, input.tokenId),
        eq(identityToken.subjectId, input.subjectId),
        isNull(identityToken.revokedAt),
      ),
    )
    .limit(1)
    .for("update");
  return token;
}

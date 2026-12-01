import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { NewToken } from "../interfaces/NewToken.ts";
import type { Token } from "../interfaces/Token.ts";
import { identityToken } from "../tables/identityToken.ts";

/**
 * Inserts a token into the transaction's tenant; `undefined` when another
 * token of the subject that is not revoked has its name.
 */
export async function insertToken(
  transaction: TenantTransaction,
  input: NewToken,
): Promise<Token | undefined> {
  const [token] = await transaction.database
    .insert(identityToken)
    .values({ ...input, tenantId: transaction.tenantId })
    .onConflictDoNothing()
    .returning();
  return token;
}

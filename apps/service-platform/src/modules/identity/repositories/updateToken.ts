import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { Token } from "../interfaces/Token.ts";
import type { UpdateTokenInput } from "../interfaces/UpdateTokenInput.ts";
import { identityToken } from "../tables/identityToken.ts";

/**
 * Changes a token of the transaction's tenant and returns it as stored.
 */
export async function updateToken(transaction: TenantTransaction, input: UpdateTokenInput): Promise<Token> {
  const [token] = await transaction.database
    .update(identityToken)
    .set(input.changes)
    .where(and(eq(identityToken.tenantId, transaction.tenantId), eq(identityToken.id, input.tokenId)))
    .returning();
  if (token === undefined) throw new Error(`Token ${input.tokenId} was not found for the update.`);
  return token;
}

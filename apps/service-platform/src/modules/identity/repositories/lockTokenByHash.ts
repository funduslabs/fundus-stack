import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IHash } from "../interfaces/IHash.ts";
import type { IOAuthToken } from "../interfaces/IOAuthToken.ts";
import { oauthToken } from "../tables/oauthToken.ts";

/**
 * Finds an access or refresh token of the transaction's tenant by its hash
 * and locks it until the end of the transaction.
 *
 * @param transaction - The transaction of the tenant that holds the lock.
 * @param input - The hash of the token the client presents.
 * @returns The token, rotated, revoked or expired ones included, or `undefined` when none matches.
 */
export async function lockTokenByHash(
  transaction: ITenantTransaction,
  input: IHash,
): Promise<IOAuthToken | undefined> {
  const [token] = await transaction.database
    .select()
    .from(oauthToken)
    .where(and(eq(oauthToken.tenantId, transaction.tenantId), eq(oauthToken.tokenHash, input.hash)))
    .for("update")
    .limit(1);
  return token;
}

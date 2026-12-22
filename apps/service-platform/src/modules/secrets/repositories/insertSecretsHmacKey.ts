import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { secretsHmacKey } from "../tables/secretsHmacKey.ts";

/**
 * Stores the HMAC key of the transaction's tenant unless it has one: of
 * requests that make one at the same time, the first wins and the others
 * read it.
 *
 * @param transaction - The transaction of the tenant.
 * @param key - The encrypted key.
 */
export async function insertSecretsHmacKey(transaction: ITenantTransaction, key: string): Promise<void> {
  await transaction.database
    .insert(secretsHmacKey)
    .values({ tenantId: transaction.tenantId, key })
    .onConflictDoNothing();
}

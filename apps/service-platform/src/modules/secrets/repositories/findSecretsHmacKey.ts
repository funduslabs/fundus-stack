import { eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { secretsHmacKey } from "../tables/secretsHmacKey.ts";

/**
 * Reads the encrypted HMAC key of the transaction's tenant.
 *
 * @param transaction - The transaction whose tenant is read.
 * @returns The ciphertext, or `undefined` before the first use.
 */
export async function findSecretsHmacKey(transaction: ITenantTransaction): Promise<string | undefined> {
  const [row] = await transaction.database
    .select({ key: secretsHmacKey.key })
    .from(secretsHmacKey)
    .where(eq(secretsHmacKey.tenantId, transaction.tenantId))
    .limit(1);
  return row?.key;
}

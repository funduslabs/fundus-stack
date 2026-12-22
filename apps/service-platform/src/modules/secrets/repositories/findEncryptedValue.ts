import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IEncryptedValue } from "../interfaces/IEncryptedValue.ts";
import type { ISecretId } from "../interfaces/ISecretId.ts";
import { secretsSecret } from "../tables/secretsSecret.ts";

/**
 * Reads the stored value of a secret of the transaction's tenant.
 *
 * @param transaction - The transaction whose tenant is searched.
 * @param input - The id of the secret.
 * @returns The ciphertexts, or `undefined` when the tenant has no such secret.
 */
export async function findEncryptedValue(
  transaction: ITenantTransaction,
  input: ISecretId,
): Promise<IEncryptedValue | undefined> {
  const [encrypted] = await transaction.database
    .select({ value: secretsSecret.value, dataKey: secretsSecret.dataKey })
    .from(secretsSecret)
    .where(and(eq(secretsSecret.tenantId, transaction.tenantId), eq(secretsSecret.id, input.secretId)))
    .limit(1);
  return encrypted;
}

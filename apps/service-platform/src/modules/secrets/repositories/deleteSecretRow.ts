import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISecretId } from "../interfaces/ISecretId.ts";
import { secretsSecret } from "../tables/secretsSecret.ts";

/**
 * Deletes a secret of the transaction's tenant with its value.
 *
 * @param transaction - The transaction whose tenant the secret belongs to.
 * @param input - The id of the secret.
 */
export async function deleteSecretRow(transaction: ITenantTransaction, input: ISecretId): Promise<void> {
  await transaction.database
    .delete(secretsSecret)
    .where(and(eq(secretsSecret.tenantId, transaction.tenantId), eq(secretsSecret.id, input.secretId)));
}

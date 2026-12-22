import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISecretSourceId } from "../interfaces/ISecretSourceId.ts";
import { secretsSource } from "../tables/secretsSource.ts";

/**
 * Deletes a source of the transaction's tenant that no folder is backed by.
 *
 * @param transaction - The transaction whose tenant the source belongs to.
 * @param input - The id of the source.
 */
export async function deleteSecretSourceRow(
  transaction: ITenantTransaction,
  input: ISecretSourceId,
): Promise<void> {
  await transaction.database
    .delete(secretsSource)
    .where(and(eq(secretsSource.tenantId, transaction.tenantId), eq(secretsSource.id, input.sourceId)));
}

import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISecretSource } from "../interfaces/ISecretSource.ts";
import type { ISecretSourceId } from "../interfaces/ISecretSourceId.ts";
import { secretsSource } from "../tables/secretsSource.ts";

/**
 * Reads a source of the transaction's tenant.
 *
 * @param transaction - The transaction whose tenant is searched.
 * @param input - The id of the source.
 * @returns The source, or `undefined` when the tenant has none with that id.
 */
export async function findSecretSourceById(
  transaction: ITenantTransaction,
  input: ISecretSourceId,
): Promise<ISecretSource | undefined> {
  const [source] = await transaction.database
    .select()
    .from(secretsSource)
    .where(and(eq(secretsSource.tenantId, transaction.tenantId), eq(secretsSource.id, input.sourceId)))
    .limit(1);
  return source;
}

import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { INewSecretSource } from "../interfaces/INewSecretSource.ts";
import type { ISecretSource } from "../interfaces/ISecretSource.ts";
import { secretsSource } from "../tables/secretsSource.ts";

/**
 * Inserts a source for the transaction's tenant.
 *
 * @param transaction - The transaction whose tenant gets the source.
 * @param input - The source.
 * @returns The source, or `undefined` when the tenant already has one with this slug.
 */
export async function insertSecretSource(
  transaction: ITenantTransaction,
  input: INewSecretSource,
): Promise<ISecretSource | undefined> {
  const [source] = await transaction.database
    .insert(secretsSource)
    .values({ ...input, tenantId: transaction.tenantId })
    .onConflictDoNothing()
    .returning();
  return source;
}

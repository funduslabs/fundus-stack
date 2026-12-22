import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { INewSecret } from "../interfaces/INewSecret.ts";
import { secretsSecret } from "../tables/secretsSecret.ts";

/**
 * Inserts a secret for the transaction's tenant.
 *
 * @param transaction - The transaction whose tenant gets the secret.
 * @param input - The secret with its encrypted value.
 * @returns `false` when its folder already has a secret of this name.
 */
export async function insertSecret(transaction: ITenantTransaction, input: INewSecret): Promise<boolean> {
  const rows = await transaction.database
    .insert(secretsSecret)
    .values({ ...input, tenantId: transaction.tenantId })
    .onConflictDoNothing()
    .returning({ id: secretsSecret.id });
  return rows.length > 0;
}

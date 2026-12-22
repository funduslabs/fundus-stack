import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { INewSecretBinding } from "../interfaces/INewSecretBinding.ts";
import { secretsBinding } from "../tables/secretsBinding.ts";

/**
 * Inserts a binding for the transaction's tenant.
 *
 * @param transaction - The transaction whose tenant gets the binding.
 * @param input - The binding.
 * @returns `false` when the service has this binding, or one for the same declared name, already.
 */
export async function insertSecretBinding(
  transaction: ITenantTransaction,
  input: INewSecretBinding,
): Promise<boolean> {
  const rows = await transaction.database
    .insert(secretsBinding)
    .values({ ...input, tenantId: transaction.tenantId })
    .onConflictDoNothing()
    .returning({ id: secretsBinding.id });
  return rows.length > 0;
}

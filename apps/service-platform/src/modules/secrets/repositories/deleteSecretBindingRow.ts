import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISecretBindingId } from "../interfaces/ISecretBindingId.ts";
import { secretsBinding } from "../tables/secretsBinding.ts";

/**
 * Deletes a binding of the transaction's tenant.
 *
 * @param transaction - The transaction whose tenant the binding belongs to.
 * @param input - The id of the binding.
 * @returns `false` when another request deleted it first.
 */
export async function deleteSecretBindingRow(
  transaction: ITenantTransaction,
  input: ISecretBindingId,
): Promise<boolean> {
  const rows = await transaction.database
    .delete(secretsBinding)
    .where(and(eq(secretsBinding.tenantId, transaction.tenantId), eq(secretsBinding.id, input.bindingId)))
    .returning({ id: secretsBinding.id });
  return rows.length > 0;
}

import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import type { IStartTenantPurgeArgs } from "../interfaces/IStartTenantPurgeArgs.ts";
import { insertDeletionConfirmations } from "../repositories/insertDeletionConfirmations.ts";
import { useProductRegistry } from "../../../clients/useProductRegistry.ts";

/**
 * Starts the final deletion of the transaction's tenant: records every
 * installed service as one the platform waits for and emits
 * `platform.tenant.purge_due`, which tells the services to delete the tenant's
 * data and to confirm it.
 *
 * @param transaction - The transaction of the tenant to delete.
 * @param input - The actor of the event: the operator, or the system when the platform repeats it.
 */
export async function startTenantPurge(
  transaction: ITenantTransaction,
  input: IStartTenantPurgeArgs,
): Promise<void> {
  await insertDeletionConfirmations(
    transaction,
    useProductRegistry().products.map((product) => product.slug),
  );
  await emitEvent(transaction, {
    type: "platform.tenant.purge_due",
    actor: input.actor,
    data: { tenantId: transaction.tenantId },
  });
}

import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import type { RegistryContext } from "../../../interfaces/RegistryContext.ts";
import type { StartTenantPurgeInput } from "../interfaces/StartTenantPurgeInput.ts";
import { insertDeletionConfirmations } from "../repositories/insertDeletionConfirmations.ts";
import { useProductRegistry } from "../../../clients/useProductRegistry.ts";

/**
 * Starts the final deletion of the transaction's tenant: records every
 * installed service as one the platform waits for and emits
 * `platform.tenant.purge_due`, which tells the services to delete the tenant's
 * data and to confirm it.
 */
export async function startTenantPurge(
  context: RegistryContext,
  transaction: TenantTransaction,
  input: StartTenantPurgeInput,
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

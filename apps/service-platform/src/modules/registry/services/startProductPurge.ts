import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import { deletionPeriodMs } from "../../../shared/deletionPeriodMs.ts";
import type { StartProductPurgeInput } from "../interfaces/StartProductPurgeInput.ts";
import { emitProductPurgeDue } from "../../../services/emitProductPurgeDue.ts";
import { productDataConflict } from "./productDataConflict.ts";

/**
 * Starts the final deletion of a disabled product's data, which cannot be
 * undone: `409` while the product is enabled, when nothing of it waits to be
 * deleted, before it has been disabled for 30 days and unless the tenant is
 * `active` (a shut tenant's services can confirm nothing).
 */
export async function startProductPurge(
  transaction: TenantTransaction,
  input: StartProductPurgeInput,
): Promise<void> {
  const { product, actor, deletion } = input;
  if (input.enabled) throw productDataConflict("Disable the product first.");
  if (deletion === undefined) {
    throw productDataConflict(
      "No data of the product waits to be deleted; disabling the product starts the 30 days.",
    );
  }
  const allowedAt = deletion.disabledAt.getTime() + deletionPeriodMs;
  if (Date.now() < allowedAt) {
    throw productDataConflict(`The final deletion can start on ${new Date(allowedAt).toISOString()}.`);
  }
  await input.assertDeletable(transaction);
  await emitProductPurgeDue(transaction, { product, actor });
}

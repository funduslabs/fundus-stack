import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import type { IStartProductPurgeArgs } from "../interfaces/IStartProductPurgeArgs.ts";
import { emitProductPurgeDue } from "../../../services/emitProductPurgeDue.ts";
import { productDataConflict } from "./productDataConflict.ts";

/**
 * Starts the final deletion of a disabled product's data, which cannot be
 * undone: `409` while the product is enabled, when nothing of it waits to be
 * deleted, before it has been disabled for 30 days and unless the tenant is
 * `active` (a shut tenant's services can confirm nothing).
 *
 * @param transaction - The transaction of the tenant.
 * @param input - The product, its deletion record and who starts it.
 * @returns Nothing, or why the deletion cannot start.
 */
export async function startProductPurge(
  transaction: ITenantTransaction,
  input: IStartProductPurgeArgs,
): Promise<IResult<void, IRequestError>> {
  const { product, actor, deletion } = input;
  if (input.isEnabled) return err(productDataConflict("Disable the product first."));
  if (deletion === undefined) {
    return err(
      productDataConflict(
        "No data of the product waits to be deleted; disabling the product starts the 30 days.",
      ),
    );
  }
  const allowedAt = deletion.disabledAt.getTime() + usePlatformConfig().durations.deletionPeriod;
  if (Date.now() < allowedAt) {
    return err(productDataConflict(`The final deletion can start on ${new Date(allowedAt).toISOString()}.`));
  }
  const deletable = await input.assertDeletable(transaction);
  if (!deletable.isOk) return deletable;
  await emitProductPurgeDue(transaction, { product, actor });
  return ok(undefined);
}

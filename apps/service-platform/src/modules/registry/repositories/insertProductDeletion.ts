import { createUuidV7 } from "@fundusstack/platform-sdk/core";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IProductSlug } from "../../../interfaces/IProductSlug.ts";
import { registryProductDeletion } from "../../../tables/registryProductDeletion.ts";

/**
 * Records that a product of the transaction's tenant was disabled now. It is
 * called only when the product was enabled until now, so a record that exists
 * is left over, e.g. from a replica of a version without it that enabled the
 * product: it starts over, with no start of the final deletion and no
 * confirmation, so nothing is deleted less than 30 days after the latest
 * disabling.
 *
 * @param transaction - The transaction of the tenant that disabled the product.
 * @param input - The slug of the disabled product.
 */
export async function insertProductDeletion(
  transaction: ITenantTransaction,
  input: IProductSlug,
): Promise<void> {
  const fresh = {
    id: createUuidV7(),
    disabledAt: new Date(),
    purgeDueAt: null,
    confirmedAt: null,
    remindedAt: null,
  };
  await transaction.database
    .insert(registryProductDeletion)
    .values({ tenantId: transaction.tenantId, product: input.product, ...fresh })
    .onConflictDoUpdate({
      target: [registryProductDeletion.tenantId, registryProductDeletion.product],
      set: fresh,
    });
}

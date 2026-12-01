import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { DeliveryIdInput } from "../interfaces/DeliveryIdInput.ts";
import type { ProductDelivery } from "../interfaces/ProductDelivery.ts";
import { webhooksProductDelivery } from "../tables/webhooksProductDelivery.ts";

/**
 * Finds a delivery to a product in the transaction's tenant.
 */
export async function findProductDelivery(
  transaction: TenantTransaction,
  input: DeliveryIdInput,
): Promise<ProductDelivery | undefined> {
  const [row] = await transaction.database
    .select()
    .from(webhooksProductDelivery)
    .where(
      and(
        eq(webhooksProductDelivery.tenantId, transaction.tenantId),
        eq(webhooksProductDelivery.id, input.deliveryId),
      ),
    )
    .limit(1);
  return row;
}

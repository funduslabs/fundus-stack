import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { NewWebhookSubscription } from "../interfaces/NewWebhookSubscription.ts";
import type { WebhookSubscription } from "../interfaces/WebhookSubscription.ts";
import { webhooksSubscription } from "../tables/webhooksSubscription.ts";

/**
 * Inserts a webhook subscription into the transaction's tenant.
 */
export async function insertWebhookSubscription(
  transaction: TenantTransaction,
  input: NewWebhookSubscription,
): Promise<WebhookSubscription> {
  const [subscription] = await transaction.database
    .insert(webhooksSubscription)
    .values({ tenantId: transaction.tenantId, ...input })
    .returning();
  if (subscription === undefined) throw new Error("The webhook subscription was not inserted.");
  return subscription;
}

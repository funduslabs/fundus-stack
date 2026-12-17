import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { SubscriptionIdInput } from "../interfaces/SubscriptionIdInput.ts";
import type { WebhookSubscription } from "../interfaces/WebhookSubscription.ts";
import { webhooksSubscription } from "../tables/webhooksSubscription.ts";

/**
 * Finds a webhook subscription of the transaction's tenant and locks it
 * until the transaction ends, so a change compares and writes the same
 * version and concurrent attempts count failures one after another.
 */
export async function lockWebhookSubscription(
  transaction: TenantTransaction,
  input: SubscriptionIdInput,
): Promise<WebhookSubscription | undefined> {
  const [subscription] = await transaction.database
    .select()
    .from(webhooksSubscription)
    .where(
      and(
        eq(webhooksSubscription.tenantId, transaction.tenantId),
        eq(webhooksSubscription.id, input.subscriptionId),
      ),
    )
    .limit(1)
    .for("update");
  return subscription;
}

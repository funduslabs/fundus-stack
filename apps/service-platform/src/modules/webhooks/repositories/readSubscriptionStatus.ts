import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { SubscriptionIdInput } from "../interfaces/SubscriptionIdInput.ts";
import type { WebhookSubscription } from "../interfaces/WebhookSubscription.ts";
import { webhooksSubscription } from "../tables/webhooksSubscription.ts";

/**
 * The status of a webhook subscription of the transaction's tenant, read
 * with a share lock: a change that holds the subscription (a disable in
 * progress) is waited for, so the status is the committed one.
 */
export async function readSubscriptionStatus(
  transaction: TenantTransaction,
  input: SubscriptionIdInput,
): Promise<WebhookSubscription["status"] | undefined> {
  const [row] = await transaction.database
    .select({ status: webhooksSubscription.status })
    .from(webhooksSubscription)
    .where(
      and(
        eq(webhooksSubscription.tenantId, transaction.tenantId),
        eq(webhooksSubscription.id, input.subscriptionId),
      ),
    )
    .limit(1)
    .for("share");
  return row?.status;
}

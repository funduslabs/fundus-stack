import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISubscriptionId } from "../interfaces/ISubscriptionId.ts";
import type { IWebhookSubscription } from "../interfaces/IWebhookSubscription.ts";
import { webhooksSubscription } from "../tables/webhooksSubscription.ts";

/**
 * The status of a webhook subscription of the transaction's tenant, read
 * with a share lock: a change that holds the subscription (a disable in
 * progress) is waited for, so the status is the committed one.
 *
 * @param transaction - The transaction of the subscription's tenant.
 * @param input - The subscription whose status is read.
 * @returns The status, or `undefined` when the subscription is gone.
 */
export async function readSubscriptionStatus(
  transaction: ITenantTransaction,
  input: ISubscriptionId,
): Promise<IWebhookSubscription["status"] | undefined> {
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

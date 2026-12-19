import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IWebhookSubscription } from "../interfaces/IWebhookSubscription.ts";
import { webhooksSubscription } from "../tables/webhooksSubscription.ts";

/**
 * The active webhook subscriptions of the transaction's tenant.
 *
 * @param transaction - The transaction of the tenant whose subscriptions are listed.
 * @returns The subscriptions with the status `active`.
 */
export async function listActiveWebhookSubscriptions(
  transaction: ITenantTransaction,
): Promise<IWebhookSubscription[]> {
  return transaction.database
    .select()
    .from(webhooksSubscription)
    .where(
      and(eq(webhooksSubscription.tenantId, transaction.tenantId), eq(webhooksSubscription.status, "active")),
    );
}

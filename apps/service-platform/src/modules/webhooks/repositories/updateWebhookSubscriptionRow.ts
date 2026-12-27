import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { internalError } from "../../../services/internalError.ts";
import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IUpdateWebhookSubscriptionRowArgs } from "../interfaces/IUpdateWebhookSubscriptionRowArgs.ts";
import type { IWebhookSubscription } from "../interfaces/IWebhookSubscription.ts";
import { webhooksSubscription } from "../tables/webhooksSubscription.ts";

/**
 * Writes changes to a subscription of the transaction's tenant and sets
 * `updated_at`. Returns the subscription as stored.
 *
 * @param transaction - The transaction of the subscription's tenant.
 * @param input - The subscription and the columns to set.
 * @returns The stored subscription, or `internal` when no row was updated.
 */
export async function updateWebhookSubscriptionRow(
  transaction: ITenantTransaction,
  input: IUpdateWebhookSubscriptionRowArgs,
): Promise<IResult<IWebhookSubscription, IRequestError>> {
  const [subscription] = await transaction.database
    .update(webhooksSubscription)
    .set({ ...input.changes, updatedAt: new Date() })
    .where(
      and(
        eq(webhooksSubscription.tenantId, transaction.tenantId),
        eq(webhooksSubscription.id, input.subscriptionId),
      ),
    )
    .returning();
  if (subscription === undefined) return err(internalError("The webhook subscription was not updated."));
  return ok(subscription);
}

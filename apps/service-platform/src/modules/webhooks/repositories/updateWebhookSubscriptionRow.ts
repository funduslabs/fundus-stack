import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { internalError } from "../../../services/internalError.ts";
import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import type { SubscriptionChangesInput } from "../interfaces/SubscriptionChangesInput.ts";
import type { WebhookSubscription } from "../interfaces/WebhookSubscription.ts";
import { webhooksSubscription } from "../tables/webhooksSubscription.ts";

/**
 * Writes changes to a subscription of the transaction's tenant and sets
 * `updated_at`. Returns the subscription as stored.
 */
export async function updateWebhookSubscriptionRow(
  transaction: TenantTransaction,
  input: SubscriptionChangesInput,
): Promise<IResult<WebhookSubscription, IRequestError>> {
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

import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { internalError } from "../../../services/internalError.ts";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import type { NewWebhookSubscription } from "../interfaces/NewWebhookSubscription.ts";
import type { WebhookSubscription } from "../interfaces/WebhookSubscription.ts";
import { webhooksSubscription } from "../tables/webhooksSubscription.ts";

/**
 * Inserts a webhook subscription into the transaction's tenant.
 */
export async function insertWebhookSubscription(
  transaction: TenantTransaction,
  input: NewWebhookSubscription,
): Promise<IResult<WebhookSubscription, IRequestError>> {
  const [subscription] = await transaction.database
    .insert(webhooksSubscription)
    .values({ tenantId: transaction.tenantId, ...input })
    .returning();
  if (subscription === undefined) return err(internalError("The webhook subscription was not inserted."));
  return ok(subscription);
}

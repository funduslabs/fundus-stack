import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { internalError } from "../../../services/internalError.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { INewWebhookSubscription } from "../interfaces/INewWebhookSubscription.ts";
import type { IWebhookSubscription } from "../interfaces/IWebhookSubscription.ts";
import { webhooksSubscription } from "../tables/webhooksSubscription.ts";

/**
 * Inserts a webhook subscription into the transaction's tenant.
 */
export async function insertWebhookSubscription(
  transaction: ITenantTransaction,
  input: INewWebhookSubscription,
): Promise<IResult<IWebhookSubscription, IRequestError>> {
  const [subscription] = await transaction.database
    .insert(webhooksSubscription)
    .values({ tenantId: transaction.tenantId, ...input })
    .returning();
  if (subscription === undefined) return err(internalError("The webhook subscription was not inserted."));
  return ok(subscription);
}

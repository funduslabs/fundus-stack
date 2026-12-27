import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { internalError } from "../../../services/internalError.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { INewWebhookSubscription } from "../interfaces/INewWebhookSubscription.ts";
import type { IWebhookSubscription } from "../interfaces/IWebhookSubscription.ts";
import { webhooksSubscription } from "../tables/webhooksSubscription.ts";

/**
 * Inserts a webhook subscription into the transaction's tenant.
 *
 * @param transaction - The transaction of the subscription's tenant.
 * @param input - The columns of the new subscription, its encrypted secret included.
 * @returns The stored subscription, or `internal` when no row came back.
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

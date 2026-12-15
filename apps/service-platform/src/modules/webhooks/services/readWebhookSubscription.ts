import { notFoundError, permissionMissingError } from "../../../shared/authorization/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { SubscriptionIdInput } from "../interfaces/SubscriptionIdInput.ts";
import type { WebhookSubscription } from "../interfaces/WebhookSubscription.ts";
import { findWebhookSubscription } from "../repositories/findWebhookSubscription.ts";
import { canManageWebhooks } from "./canManageWebhooks.ts";

/**
 * Reads one subscription of the organization; a missing one, or any
 * without `platform.manage_webhooks`, is `404`.
 */
export async function readWebhookSubscription(
  context: RequestContext,
  input: SubscriptionIdInput,
): Promise<WebhookSubscription> {
  const tenantId = requestTenantOf(context).id;
  if (!(await canManageWebhooks(context))) throw permissionMissingError();
  const subscription = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) => findWebhookSubscription(transaction, input),
  });
  if (subscription === undefined) throw notFoundError("The webhook subscription");
  return subscription;
}

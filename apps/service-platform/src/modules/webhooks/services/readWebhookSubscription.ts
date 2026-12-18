import { toHttpError } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { permissionMissingError } from "../../../errors/permissionMissingError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { SubscriptionIdInput } from "../interfaces/SubscriptionIdInput.ts";
import type { WebhookSubscription } from "../interfaces/WebhookSubscription.ts";
import { findWebhookSubscription } from "../repositories/findWebhookSubscription.ts";
import { canManageWebhooks } from "./canManageWebhooks.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Reads one subscription of the organization; needs
 * `platform.manage_webhooks` (`403`); a missing one is `404`.
 */
export async function readWebhookSubscription(
  context: RequestContext,
  input: SubscriptionIdInput,
): Promise<WebhookSubscription> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  if (!(await canManageWebhooks(context))) throw toHttpError(permissionMissingError());
  const subscription = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) => findWebhookSubscription(transaction, input),
  });
  if (subscription === undefined) throw toHttpError(notFoundError("The webhook subscription"));
  return subscription;
}

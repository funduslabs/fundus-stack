import { createResourceResult, type OperationResult } from "@fundusstack/server";
import { toWebhookSubscriptionResource } from "../mappers/toWebhookSubscriptionResource.ts";
import { updateWebhookSubscription } from "../services/updateWebhookSubscription.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { UpdateWebhookSubscriptionRequest } from "../interfaces/UpdateWebhookSubscriptionRequest.ts";

/**
 * `PATCH /webhook/subscriptions/{id}`: changes, disables or enables a
 * subscription.
 */
export async function updateWebhookSubscriptionHandler(
  context: RequestContext,
  input: UpdateWebhookSubscriptionRequest,
): Promise<OperationResult> {
  const subscription = await updateWebhookSubscription(context, {
    subscriptionId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  return createResourceResult({
    status: 200,
    resource: toWebhookSubscriptionResource(context, subscription),
  });
}

import { createResourceResult, parseFieldsets, type OperationResult } from "@fundusstack/server";
import { toWebhookSubscriptionResource } from "../mappers/toWebhookSubscriptionResource.ts";
import { readWebhookSubscription } from "../services/readWebhookSubscription.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { GetWebhookSubscriptionRequest } from "../interfaces/GetWebhookSubscriptionRequest.ts";

/**
 * `GET /webhook/subscriptions/{id}`: one subscription, without its secret.
 */
export async function getWebhookSubscriptionHandler(
  context: RequestContext,
  input: GetWebhookSubscriptionRequest,
): Promise<OperationResult> {
  const subscription = await readWebhookSubscription(context, { subscriptionId: input.path.id });
  return createResourceResult({
    status: 200,
    resource: toWebhookSubscriptionResource(context, subscription),
    fieldsets: parseFieldsets(input.query),
  });
}

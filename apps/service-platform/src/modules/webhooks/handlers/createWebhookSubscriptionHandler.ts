import { createResourceResult, type OperationResult } from "@fundusstack/server";
import { toWebhookSubscriptionResource } from "../mappers/toWebhookSubscriptionResource.ts";
import { createWebhookSubscription } from "../services/createWebhookSubscription.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { CreateWebhookSubscriptionRequest } from "../interfaces/CreateWebhookSubscriptionRequest.ts";

/**
 * `POST /webhook/subscriptions`: subscribes an endpoint; the signing secret
 * is returned once, in `meta.secret`.
 */
export async function createWebhookSubscriptionHandler(
  context: RequestContext,
  input: CreateWebhookSubscriptionRequest,
): Promise<OperationResult> {
  const created = await createWebhookSubscription(context, input.body.data.attributes);
  return createResourceResult({
    status: 201,
    resource: toWebhookSubscriptionResource(context, created.subscription),
    meta: { secret: created.secret },
  });
}

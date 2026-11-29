import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { toWebhookSubscriptionResource } from "../mappers/toWebhookSubscriptionResource.ts";
import { createWebhookSubscription } from "../services/createWebhookSubscription.ts";

/**
 * `POST /webhook/subscriptions`: subscribes an endpoint; the signing secret
 * is returned once, in `meta.secret`.
 */
export const createWebhookSubscriptionHandler: OperationHandler<"createWebhookSubscription"> = async (
  context,
  input,
) => {
  const created = await createWebhookSubscription(context, input.body.data.attributes);
  return createResourceResult({
    status: 201,
    resource: toWebhookSubscriptionResource(context, created.subscription),
    meta: { secret: created.secret },
  });
};

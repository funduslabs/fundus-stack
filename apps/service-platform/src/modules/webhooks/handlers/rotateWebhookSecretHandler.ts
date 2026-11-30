import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { toWebhookSubscriptionResource } from "../mappers/toWebhookSubscriptionResource.ts";
import { rotateWebhookSecret } from "../services/rotateWebhookSecret.ts";

/**
 * `POST /webhook/subscriptions/{id}/rotate-secret`: a new signing secret,
 * returned once in `meta.secret`.
 */
export const rotateWebhookSecretHandler: OperationHandler<"rotateWebhookSecret"> = async (context, input) => {
  const rotated = await rotateWebhookSecret(context, { subscriptionId: input.path.id });
  return createResourceResult({
    status: 200,
    resource: toWebhookSubscriptionResource(context, rotated.subscription),
    meta: { secret: rotated.secret },
  });
};

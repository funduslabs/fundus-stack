import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { parseFieldsets } from "../../../http/jsonApi/parseFieldsets.ts";
import { toWebhookSubscriptionResource } from "../mappers/toWebhookSubscriptionResource.ts";
import { readWebhookSubscription } from "../services/readWebhookSubscription.ts";

/**
 * `GET /webhook/subscriptions/{id}`: one subscription, without its secret.
 */
export const getWebhookSubscriptionHandler: OperationHandler<"getWebhookSubscription"> = async (
  context,
  input,
) => {
  const subscription = await readWebhookSubscription(context, { subscriptionId: input.path.id });
  return createResourceResult({
    status: 200,
    resource: toWebhookSubscriptionResource(context, subscription),
    fieldsets: parseFieldsets(input.query),
  });
};

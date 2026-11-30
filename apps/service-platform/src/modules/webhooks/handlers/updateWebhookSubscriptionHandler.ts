import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { toWebhookSubscriptionResource } from "../mappers/toWebhookSubscriptionResource.ts";
import { updateWebhookSubscription } from "../services/updateWebhookSubscription.ts";

/**
 * `PATCH /webhook/subscriptions/{id}`: changes, disables or enables a
 * subscription.
 */
export const updateWebhookSubscriptionHandler: OperationHandler<"updateWebhookSubscription"> = async (
  context,
  input,
) => {
  const subscription = await updateWebhookSubscription(context, {
    subscriptionId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  return createResourceResult({
    status: 200,
    resource: toWebhookSubscriptionResource(context, subscription),
  });
};

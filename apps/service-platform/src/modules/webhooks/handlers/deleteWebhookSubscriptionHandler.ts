import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { deleteWebhookSubscription } from "../services/deleteWebhookSubscription.ts";

/**
 * `DELETE /webhook/subscriptions/{id}`: deletes a subscription and its
 * delivery log.
 */
export const deleteWebhookSubscriptionHandler: OperationHandler<"deleteWebhookSubscription"> = async (
  context,
  input,
) => {
  await deleteWebhookSubscription(context, {
    subscriptionId: input.path.id,
    ifMatch: input.headers["if-match"],
  });
  return { status: 204 };
};

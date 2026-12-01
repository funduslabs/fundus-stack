import type { OperationResult } from "@fundusstack/server";
import { deleteWebhookSubscription } from "../services/deleteWebhookSubscription.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { DeleteWebhookSubscriptionRequest } from "../interfaces/DeleteWebhookSubscriptionRequest.ts";

/**
 * `DELETE /webhook/subscriptions/{id}`: deletes a subscription and its
 * delivery log.
 */
export async function deleteWebhookSubscriptionHandler(
  context: RequestContext,
  input: DeleteWebhookSubscriptionRequest,
): Promise<OperationResult> {
  await deleteWebhookSubscription(context, {
    subscriptionId: input.path.id,
    ifMatch: input.headers["if-match"],
  });
  return { status: 204 };
}

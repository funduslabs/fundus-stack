import { type IResult, ok } from "@fundusstack/core";
import { createResourceResult, type IOperationResult, type IRequestError } from "@fundusstack/server";
import { toWebhookSubscriptionResource } from "./toWebhookSubscriptionResource.ts";
import { updateWebhookSubscription } from "./updateWebhookSubscription.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { UpdateWebhookSubscriptionRequest } from "../interfaces/UpdateWebhookSubscriptionRequest.ts";

/**
 * `PATCH /webhook-subscriptions/{id}`: changes, disables or enables a
 * subscription.
 *
 * @param context - The request.
 * @param input - The validated request.
 * @returns The `200`, or why it was refused.
 */
export async function updateWebhookSubscriptionHandler(
  context: RequestContext,
  input: UpdateWebhookSubscriptionRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const subscription = await updateWebhookSubscription(context, {
    subscriptionId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  if (!subscription.isOk) return subscription;
  return ok(
    createResourceResult({
      status: 200,
      resource: toWebhookSubscriptionResource(context, subscription.value),
    }),
  );
}

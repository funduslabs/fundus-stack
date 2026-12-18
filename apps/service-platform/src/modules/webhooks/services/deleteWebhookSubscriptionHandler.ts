import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import { deleteWebhookSubscription } from "./deleteWebhookSubscription.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { DeleteWebhookSubscriptionRequest } from "../interfaces/DeleteWebhookSubscriptionRequest.ts";

/**
 * `DELETE /webhook-subscriptions/{id}`: deletes a subscription and its
 * delivery log.
 *
 * @param context - The request.
 * @param input - The validated request.
 * @returns The `204`, or why it was refused.
 */
export async function deleteWebhookSubscriptionHandler(
  context: RequestContext,
  input: DeleteWebhookSubscriptionRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const deleted = await deleteWebhookSubscription(context, {
    subscriptionId: input.path.id,
    ifMatch: input.headers["if-match"],
  });
  return deleted.isOk ? ok({ status: 204 }) : deleted;
}

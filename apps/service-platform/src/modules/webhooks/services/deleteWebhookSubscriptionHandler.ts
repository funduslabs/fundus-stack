import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import { deleteWebhookSubscription } from "./deleteWebhookSubscription.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDeleteWebhookSubscriptionRequest } from "../interfaces/IDeleteWebhookSubscriptionRequest.ts";

/**
 * `DELETE /webhook-subscriptions/{id}`: deletes a subscription and its
 * delivery log.
 *
 * @param context - The request.
 * @param input - The validated request.
 * @returns The `204`, or why it was refused.
 */
export async function deleteWebhookSubscriptionHandler(
  context: IRequestContext,
  input: IDeleteWebhookSubscriptionRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const deleted = await deleteWebhookSubscription(context, {
    subscriptionId: input.path.id,
    ifMatch: input.headers["if-match"],
  });
  return deleted.isOk ? ok({ status: 204 }) : deleted;
}

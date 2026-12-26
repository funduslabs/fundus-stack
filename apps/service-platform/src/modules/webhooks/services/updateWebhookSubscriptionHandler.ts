import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toWebhookSubscriptionResource } from "./toWebhookSubscriptionResource.ts";
import { updateWebhookSubscription } from "./updateWebhookSubscription.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IUpdateWebhookSubscriptionRequest } from "../interfaces/IUpdateWebhookSubscriptionRequest.ts";

/**
 * `PATCH /webhook-subscriptions/{id}`: changes, disables or enables a
 * subscription.
 *
 * @param context - The request.
 * @param input - The validated request.
 * @returns The `200`, or why it was refused.
 */
export async function updateWebhookSubscriptionHandler(
  context: IRequestContext,
  input: IUpdateWebhookSubscriptionRequest,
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

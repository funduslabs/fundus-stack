import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toWebhookSubscriptionResource } from "./toWebhookSubscriptionResource.ts";
import { readWebhookSubscription } from "./readWebhookSubscription.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetWebhookSubscriptionRequest } from "../interfaces/IGetWebhookSubscriptionRequest.ts";

/**
 * `GET /webhook-subscriptions/{id}`: one subscription, without its secret.
 *
 * @param context - The request.
 * @param input - The validated request.
 * @returns The `200`, or why it was refused.
 */
export async function getWebhookSubscriptionHandler(
  context: IRequestContext,
  input: IGetWebhookSubscriptionRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const subscription = await readWebhookSubscription(context, { subscriptionId: input.path.id });
  if (!subscription.isOk) return subscription;
  return ok(
    createResourceResult({
      status: 200,
      resource: toWebhookSubscriptionResource(context, subscription.value),
      fieldsets: parseFieldsets(input.query),
    }),
  );
}

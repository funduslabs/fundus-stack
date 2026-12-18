import { type IResult, ok } from "@fundusstack/core";
import {
  createResourceResult,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server";
import { toWebhookSubscriptionResource } from "./toWebhookSubscriptionResource.ts";
import { readWebhookSubscription } from "./readWebhookSubscription.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { GetWebhookSubscriptionRequest } from "../interfaces/GetWebhookSubscriptionRequest.ts";

/**
 * `GET /webhook-subscriptions/{id}`: one subscription, without its secret.
 *
 * @param context - The request.
 * @param input - The validated request.
 * @returns The `200`, or why it was refused.
 */
export async function getWebhookSubscriptionHandler(
  context: RequestContext,
  input: GetWebhookSubscriptionRequest,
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

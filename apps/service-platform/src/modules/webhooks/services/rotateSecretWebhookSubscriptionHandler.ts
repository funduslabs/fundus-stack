import { type IResult, ok } from "@fundusstack/core";
import { createResourceResult, type OperationResult, type RequestError } from "@fundusstack/server";
import { toWebhookSubscriptionResource } from "./toWebhookSubscriptionResource.ts";
import { rotateSecretWebhookSubscription } from "./rotateSecretWebhookSubscription.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { RotateSecretWebhookSubscriptionRequest } from "../interfaces/RotateSecretWebhookSubscriptionRequest.ts";

/**
 * `POST /webhook-subscriptions/{id}/rotate-secret`: a new signing secret,
 * returned once in `meta.secret`.
 *
 * @param context - The request.
 * @param input - The validated request.
 * @returns The `200`, or why it was refused.
 */
export async function rotateSecretWebhookSubscriptionHandler(
  context: RequestContext,
  input: RotateSecretWebhookSubscriptionRequest,
): Promise<IResult<OperationResult, RequestError>> {
  const rotated = await rotateSecretWebhookSubscription(context, { subscriptionId: input.path.id });
  if (!rotated.isOk) return rotated;
  return ok(
    createResourceResult({
      status: 200,
      resource: toWebhookSubscriptionResource(context, rotated.value.subscription),
      meta: { secret: rotated.value.secret },
    }),
  );
}

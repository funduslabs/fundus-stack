import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toWebhookSubscriptionResource } from "./toWebhookSubscriptionResource.ts";
import { rotateSecretWebhookSubscription } from "./rotateSecretWebhookSubscription.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IRotateSecretWebhookSubscriptionRequest } from "../interfaces/IRotateSecretWebhookSubscriptionRequest.ts";

/**
 * `POST /webhook-subscriptions/{id}/rotate-secret`: a new signing secret,
 * returned once in `meta.credential`.
 *
 * @param context - The request.
 * @param input - The validated request.
 * @returns The `200`, or why it was refused.
 */
export async function rotateSecretWebhookSubscriptionHandler(
  context: IRequestContext,
  input: IRotateSecretWebhookSubscriptionRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const rotated = await rotateSecretWebhookSubscription(context, { subscriptionId: input.path.id });
  if (!rotated.isOk) return rotated;
  return ok(
    createResourceResult({
      status: 200,
      resource: toWebhookSubscriptionResource(context, rotated.value.subscription),
      meta: { credential: rotated.value.secret },
    }),
  );
}

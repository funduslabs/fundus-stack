import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toWebhookSubscriptionResource } from "./toWebhookSubscriptionResource.ts";
import { createWebhookSubscription } from "./createWebhookSubscription.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICreateWebhookSubscriptionRequest } from "../interfaces/ICreateWebhookSubscriptionRequest.ts";

/**
 * `POST /webhook-subscriptions`: subscribes an endpoint; the signing secret
 * is returned once, in `meta.credential`.
 *
 * @param context - The request.
 * @param input - The validated request.
 * @returns The `201`, or why it was refused.
 */
export async function createWebhookSubscriptionHandler(
  context: IRequestContext,
  input: ICreateWebhookSubscriptionRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const created = await createWebhookSubscription(context, input.body.data.attributes);
  if (!created.isOk) return created;
  return ok(
    createResourceResult({
      status: 201,
      resource: toWebhookSubscriptionResource(context, created.value.subscription),
      meta: { credential: created.value.secret },
    }),
  );
}

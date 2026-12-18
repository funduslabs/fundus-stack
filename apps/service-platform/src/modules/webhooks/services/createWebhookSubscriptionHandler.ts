import { type IResult, ok } from "@fundusstack/core";
import { createResourceResult, type IOperationResult, type IRequestError } from "@fundusstack/server";
import { toWebhookSubscriptionResource } from "./toWebhookSubscriptionResource.ts";
import { createWebhookSubscription } from "./createWebhookSubscription.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { CreateWebhookSubscriptionRequest } from "../interfaces/CreateWebhookSubscriptionRequest.ts";

/**
 * `POST /webhook-subscriptions`: subscribes an endpoint; the signing secret
 * is returned once, in `meta.secret`.
 *
 * @param context - The request.
 * @param input - The validated request.
 * @returns The `201`, or why it was refused.
 */
export async function createWebhookSubscriptionHandler(
  context: RequestContext,
  input: CreateWebhookSubscriptionRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const created = await createWebhookSubscription(context, input.body.data.attributes);
  if (!created.isOk) return created;
  return ok(
    createResourceResult({
      status: 201,
      resource: toWebhookSubscriptionResource(context, created.value.subscription),
      meta: { secret: created.value.secret },
    }),
  );
}

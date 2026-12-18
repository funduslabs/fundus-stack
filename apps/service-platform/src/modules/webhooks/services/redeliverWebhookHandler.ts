import { type IResult, ok } from "@fundusstack/core";
import { createResourceResult, type OperationResult, type RequestError } from "@fundusstack/server";
import { toWebhookDeliveryResource } from "./toWebhookDeliveryResource.ts";
import { redeliverWebhook } from "./redeliverWebhook.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { RedeliverWebhookRequest } from "../interfaces/RedeliverWebhookRequest.ts";

/**
 * `POST /webhook/deliveries/{id}/redeliver`: delivers the event again as a
 * new delivery.
 *
 * @param context - The request.
 * @param input - The validated request.
 * @returns The `201`, or why it was refused.
 */
export async function redeliverWebhookHandler(
  context: RequestContext,
  input: RedeliverWebhookRequest,
): Promise<IResult<OperationResult, RequestError>> {
  const delivery = await redeliverWebhook(context, { deliveryId: input.path.id });
  if (!delivery.isOk) return delivery;
  return ok(
    createResourceResult({ status: 201, resource: toWebhookDeliveryResource(context, delivery.value) }),
  );
}

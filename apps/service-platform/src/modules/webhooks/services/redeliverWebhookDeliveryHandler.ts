import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toWebhookDeliveryResource } from "./toWebhookDeliveryResource.ts";
import { redeliverWebhookDelivery } from "./redeliverWebhookDelivery.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IRedeliverWebhookDeliveryRequest } from "../interfaces/IRedeliverWebhookDeliveryRequest.ts";

/**
 * `POST /webhook-deliveries/{id}/redeliver`: delivers the event again as a
 * new delivery.
 *
 * @param context - The request.
 * @param input - The validated request.
 * @returns The `201`, or why it was refused.
 */
export async function redeliverWebhookDeliveryHandler(
  context: IRequestContext,
  input: IRedeliverWebhookDeliveryRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const delivery = await redeliverWebhookDelivery(context, { deliveryId: input.path.id });
  if (!delivery.isOk) return delivery;
  return ok(
    createResourceResult({ status: 201, resource: toWebhookDeliveryResource(context, delivery.value) }),
  );
}

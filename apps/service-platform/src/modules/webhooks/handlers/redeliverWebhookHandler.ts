import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { toWebhookDeliveryResource } from "../mappers/toWebhookDeliveryResource.ts";
import { redeliverWebhook } from "../services/redeliverWebhook.ts";

/**
 * `POST /webhook/deliveries/{id}/redeliver`: delivers the event again as a
 * new delivery.
 */
export const redeliverWebhookHandler: OperationHandler<"redeliverWebhook"> = async (context, input) => {
  const delivery = await redeliverWebhook(context, { deliveryId: input.path.id });
  return createResourceResult({ status: 201, resource: toWebhookDeliveryResource(context, delivery) });
};

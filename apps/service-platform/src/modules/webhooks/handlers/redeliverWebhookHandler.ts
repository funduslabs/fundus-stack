import { createResourceResult, type OperationResult } from "@fundusstack/server";
import { toWebhookDeliveryResource } from "../mappers/toWebhookDeliveryResource.ts";
import { redeliverWebhook } from "../services/redeliverWebhook.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { RedeliverWebhookRequest } from "../interfaces/RedeliverWebhookRequest.ts";

/**
 * `POST /webhook/deliveries/{id}/redeliver`: delivers the event again as a
 * new delivery.
 */
export async function redeliverWebhookHandler(
  context: RequestContext,
  input: RedeliverWebhookRequest,
): Promise<OperationResult> {
  const delivery = await redeliverWebhook(context, { deliveryId: input.path.id });
  return createResourceResult({ status: 201, resource: toWebhookDeliveryResource(context, delivery) });
}

import { createResourceResult, parseFieldsets, type OperationResult } from "@fundusstack/server";
import { toWebhookDeliveryResource } from "../mappers/toWebhookDeliveryResource.ts";
import { readWebhookDelivery } from "../services/readWebhookDelivery.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { GetWebhookDeliveryRequest } from "../interfaces/GetWebhookDeliveryRequest.ts";

/**
 * `GET /webhook/deliveries/{id}`: one delivery, with its subscription when
 * `include=subscription`.
 */
export async function getWebhookDeliveryHandler(
  context: RequestContext,
  input: GetWebhookDeliveryRequest,
): Promise<OperationResult> {
  const { delivery, included } = await readWebhookDelivery(context, {
    deliveryId: input.path.id,
    include: input.query.include,
  });
  return createResourceResult({
    status: 200,
    resource: toWebhookDeliveryResource(context, delivery),
    fieldsets: parseFieldsets(input.query),
    ...(included.length === 0 ? {} : { included }),
  });
}

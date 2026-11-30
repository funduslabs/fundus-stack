import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { parseFieldsets } from "../../../http/jsonApi/parseFieldsets.ts";
import { toWebhookDeliveryResource } from "../mappers/toWebhookDeliveryResource.ts";
import { readWebhookDelivery } from "../services/readWebhookDelivery.ts";

/**
 * `GET /webhook/deliveries/{id}`: one delivery, with its subscription when
 * `include=subscription`.
 */
export const getWebhookDeliveryHandler: OperationHandler<"getWebhookDelivery"> = async (context, input) => {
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
};

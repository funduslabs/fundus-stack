import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { applySparseFieldsets } from "../../../http/jsonApi/applySparseFieldsets.ts";
import { createCollectionDocument } from "../../../http/jsonApi/createCollectionDocument.ts";
import { parseFieldsets } from "../../../http/jsonApi/parseFieldsets.ts";
import { toWebhookDeliveryResource } from "../mappers/toWebhookDeliveryResource.ts";
import { listWebhookDeliveries } from "../services/listWebhookDeliveries.ts";

/**
 * `GET /webhook/deliveries`: a page of the delivery log.
 */
export const listWebhookDeliveriesHandler: OperationHandler<"listWebhookDeliveries"> = async (
  context,
  input,
) => {
  const { page, included } = await listWebhookDeliveries(context, input.query);
  const fieldsets = parseFieldsets(input.query);
  const document = createCollectionDocument({
    resources: page.rows.map((delivery) =>
      applySparseFieldsets({ resource: toWebhookDeliveryResource(context, delivery), fieldsets }),
    ),
    url: context.url,
    ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
    ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
  });
  return { status: 200, document: included.length === 0 ? document : { ...document, included } };
};

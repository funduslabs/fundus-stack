import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type OperationResult,
} from "@fundusstack/server";
import { toWebhookDeliveryResource } from "../mappers/toWebhookDeliveryResource.ts";
import { listWebhookDeliveries } from "../services/listWebhookDeliveries.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListWebhookDeliveriesRequest } from "../interfaces/ListWebhookDeliveriesRequest.ts";

/**
 * `GET /webhook/deliveries`: a page of the delivery log.
 */
export async function listWebhookDeliveriesHandler(
  context: RequestContext,
  input: ListWebhookDeliveriesRequest,
): Promise<OperationResult> {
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
}

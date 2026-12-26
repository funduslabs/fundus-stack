import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toWebhookDeliveryResource } from "./toWebhookDeliveryResource.ts";
import { listWebhookDeliveries } from "./listWebhookDeliveries.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListWebhookDeliveriesRequest } from "../interfaces/IListWebhookDeliveriesRequest.ts";

/**
 * `GET /webhook-deliveries`: a page of the delivery log.
 *
 * @param context - The request.
 * @param input - The validated request.
 * @returns The `200`, or why it was refused.
 */
export async function listWebhookDeliveriesHandler(
  context: IRequestContext,
  input: IListWebhookDeliveriesRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const listed = await listWebhookDeliveries(context, input.query);
  if (!listed.isOk) return listed;
  const { page, included } = listed.value;
  const fieldsets = parseFieldsets(input.query);
  const document = createCollectionDocument({
    resources: page.rows.map((delivery) =>
      applySparseFieldsets({ resource: toWebhookDeliveryResource(context, delivery), fieldsets }),
    ),
    url: context.url,
    ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
    ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
  });
  return ok({ status: 200, document: included.length === 0 ? document : { ...document, included } });
}

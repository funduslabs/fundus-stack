import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toWebhookDeliveryResource } from "./toWebhookDeliveryResource.ts";
import { readWebhookDelivery } from "./readWebhookDelivery.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetWebhookDeliveryRequest } from "../interfaces/IGetWebhookDeliveryRequest.ts";

/**
 * `GET /webhook-deliveries/{id}`: one delivery, with its subscription when
 * `include=subscription`.
 *
 * @param context - The request.
 * @param input - The validated request.
 * @returns The `200`, or why it was refused.
 */
export async function getWebhookDeliveryHandler(
  context: IRequestContext,
  input: IGetWebhookDeliveryRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const read = await readWebhookDelivery(context, {
    deliveryId: input.path.id,
    include: input.query.include,
  });
  if (!read.isOk) return read;
  const { delivery, included } = read.value;
  return ok(
    createResourceResult({
      status: 200,
      resource: toWebhookDeliveryResource(context, delivery),
      fieldsets: parseFieldsets(input.query),
      ...(included.length === 0 ? {} : { included }),
    }),
  );
}

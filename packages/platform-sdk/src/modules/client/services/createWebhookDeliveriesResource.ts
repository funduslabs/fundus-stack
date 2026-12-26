import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { jsonApiAccept } from "../../api/constants/jsonApiAccept.ts";
import { listQuery } from "../../api/services/listQuery.ts";
import type { IRequestSettings } from "../../api/interfaces/IRequestSettings.ts";
import { signalOption } from "../../api/services/signalOption.ts";
import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import { listOperations } from "./listOperations.ts";
import { malformedAnswer } from "../errors/malformedAnswer.ts";
import { readResourcePage } from "./readResourcePage.ts";
import { toResource } from "./toResource.ts";
import { fieldOf } from "./fieldOf.ts";
import { idempotencyHeader } from "./idempotencyHeader.ts";
import { readDocument } from "./readDocument.ts";
import { requireId } from "./requireId.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";
import type { IRedeliverArgs } from "../interfaces/IRedeliverArgs.ts";
import type { IWebhookDeliveriesResource } from "../interfaces/IWebhookDeliveriesResource.ts";
import type { IWebhookDelivery } from "../interfaces/IWebhookDelivery.ts";
import { webhookDeliverySchema } from "../schemas/webhookDeliverySchema.ts";

/** The JSON:API type of a delivery. */
const TYPE = "webhook-deliveries";

/**
 * A `webhook-deliveries` resource as a delivery: its attributes, the id of
 * its subscription and of the delivery it repeats.
 */
function toWebhookDelivery(value: unknown, operation: string): IResult<IWebhookDelivery, IApiError> {
  const delivery = toResource(value, {
    operation,
    type: TYPE,
    schema: webhookDeliverySchema,
  });
  if (!delivery.isOk) return delivery;
  const relationships = fieldOf(value, "relationships");
  const subscriptionId = relatedId(relationships, "subscription");
  const redeliveryOf = relatedId(relationships, "redeliveryOf");
  if (typeof subscriptionId !== "string") return err(malformedAnswer(operation));
  if (redeliveryOf === undefined) return err(malformedAnswer(operation));
  return ok({ ...delivery.value, subscriptionId, redeliveryOf });
}

/** The id of a to-one relationship: a string, `null` when empty, `undefined` when unreadable. */
function relatedId(relationships: unknown, name: string): string | null | undefined {
  const data = fieldOf(fieldOf(relationships, name), "data");
  if (data === null) return null;
  const id = fieldOf(data, "id");
  return typeof id === "string" ? id : undefined;
}

/**
 * The delivery log of the organisation's webhooks (`/webhook-deliveries`) and redelivery.
 *
 * @param api - The platform API the requests go through.
 * @returns The webhook deliveries resource.
 */
export function createWebhookDeliveriesResource(api: IPlatformApi): IWebhookDeliveriesResource {
  const operation = "GET /webhook-deliveries";
  return {
    ...listOperations(async (input, after, signal) => {
      const query = listQuery(input, after);
      if (!query.isOk) return query;
      return readResourcePage(
        () =>
          api.GET("/api/platform/v1/webhook-deliveries", {
            params: { query: query.value },
            headers: jsonApiAccept,
            ...signalOption(signal),
          }),
        operation,
        (value) => toWebhookDelivery(value, operation),
      );
    }),
    get: (id, options) => getWebhookDelivery(api, id, options),
    redeliver: (id, options) => redeliver(api, id, options),
  };
}

/** `GET /webhook-deliveries/{id}`: one delivery. */
async function getWebhookDelivery(
  api: IPlatformApi,
  id: string,
  options: IRequestSettings | undefined,
): Promise<IResult<IWebhookDelivery, IApiError>> {
  const checkedId = requireId(id, "webhook delivery");
  if (!checkedId.isOk) return checkedId;
  const of = "GET /webhook-deliveries/{id}";
  const answer = await readDocument(
    () =>
      api.GET("/api/platform/v1/webhook-deliveries/{id}", {
        params: { path: { id: checkedId.value } },
        headers: jsonApiAccept,
        ...signalOption(options?.signal),
      }),
    of,
  );
  return answer.isOk ? toWebhookDelivery(answer.value.data, of) : answer;
}

/** `POST /webhook-deliveries/{id}/redeliver`: sends a delivery once more. */
async function redeliver(
  api: IPlatformApi,
  id: string,
  options: IRedeliverArgs | undefined,
): Promise<IResult<IWebhookDelivery, IApiError>> {
  const checkedId = requireId(id, "webhook delivery");
  if (!checkedId.isOk) return checkedId;
  const of = "POST /webhook-deliveries/{id}/redeliver";
  const answer = await readDocument(
    () =>
      api.POST("/api/platform/v1/webhook-deliveries/{id}/redeliver", {
        params: {
          path: { id: checkedId.value },
          header: idempotencyHeader(options),
        },
        headers: jsonApiAccept,
        ...signalOption(options?.signal),
      }),
    of,
  );
  return answer.isOk ? toWebhookDelivery(answer.value.data, of) : answer;
}

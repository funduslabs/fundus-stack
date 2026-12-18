import { type ApiError, jsonApiAccept, listQuery, signalOption } from "@fundusstack/api-client";
import { err, type IResult, ok } from "@fundusstack/core";
import { listOperations } from "../http/listOperations.ts";
import { malformedAnswer } from "../http/malformedAnswer.ts";
import { readResourcePage } from "../http/readResourcePage.ts";
import { toResource } from "../http/toResource.ts";
import { idempotencyHeader } from "../http/idempotencyHeader.ts";
import { readDocument } from "../http/readDocument.ts";
import { requireId } from "../http/requireId.ts";
import type { PlatformApi } from "../interfaces/PlatformApi.ts";
import type { WebhookDeliveriesResource } from "../interfaces/WebhookDeliveriesResource.ts";
import type { WebhookDelivery } from "../interfaces/WebhookDelivery.ts";

/** The JSON:API type of a delivery. */
const TYPE = "webhook-deliveries";

/**
 * A `webhook-deliveries` resource as a delivery: its attributes, the id of
 * its subscription and of the delivery it repeats.
 */
function toWebhookDelivery(value: unknown, operation: string): IResult<WebhookDelivery, ApiError> {
  const delivery = toResource<Omit<WebhookDelivery, "subscriptionId" | "redeliveryOf">>(value, {
    operation,
    type: TYPE,
  });
  if (!delivery.isOk) return delivery;
  const relationships = (value as { relationships?: unknown }).relationships;
  const subscriptionId = relatedId(relationships, "subscription");
  const redeliveryOf = relatedId(relationships, "redeliveryOf");
  if (typeof subscriptionId !== "string") return err(malformedAnswer(operation));
  if (redeliveryOf === undefined) return err(malformedAnswer(operation));
  return ok({ ...delivery.value, subscriptionId, redeliveryOf });
}

/** The id of a to-one relationship: a string, `null` when empty, `undefined` when unreadable. */
function relatedId(relationships: unknown, name: string): string | null | undefined {
  if (typeof relationships !== "object" || relationships === null) return undefined;
  const relationship: unknown = (relationships as Record<string, unknown>)[name];
  if (typeof relationship !== "object" || relationship === null || !("data" in relationship))
    return undefined;
  const { data } = relationship;
  if (data === null) return null;
  return typeof data === "object" && "id" in data && typeof data.id === "string" ? data.id : undefined;
}

/** The delivery log of the organisation's webhooks (`/webhook/deliveries`) and redelivery. */
export function createWebhookDeliveriesResource(api: PlatformApi): WebhookDeliveriesResource {
  const operation = "GET /webhook/deliveries";
  return {
    ...listOperations(async (input, after, signal) => {
      const query = listQuery(input, after);
      if (!query.isOk) return query;
      return readResourcePage(
        () =>
          api.GET("/api/platform/v1/webhook/deliveries", {
            params: { query: query.value },
            headers: jsonApiAccept,
            ...signalOption(signal),
          }),
        operation,
        (value) => toWebhookDelivery(value, operation),
      );
    }),
    get: async (id, options) => {
      const checkedId = requireId(id, "webhook delivery");
      if (!checkedId.isOk) return checkedId;
      const of = "GET /webhook/deliveries/{id}";
      const answer = await readDocument(
        () =>
          api.GET("/api/platform/v1/webhook/deliveries/{id}", {
            params: { path: { id: checkedId.value } },
            headers: jsonApiAccept,
            ...signalOption(options?.signal),
          }),
        of,
      );
      return answer.isOk ? toWebhookDelivery(answer.value.data, of) : answer;
    },
    redeliver: async (id, options) => {
      const checkedId = requireId(id, "webhook delivery");
      if (!checkedId.isOk) return checkedId;
      const of = "POST /webhook/deliveries/{id}/redeliver";
      const answer = await readDocument(
        () =>
          api.POST("/api/platform/v1/webhook/deliveries/{id}/redeliver", {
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
    },
  };
}

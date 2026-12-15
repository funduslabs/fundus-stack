import { jsonApiAccept, listQuery, signalOption } from "@fundusstack/api-client";
import { listOperations, malformedAnswer, readResourcePage, toResource } from "../http/platformJsonApi.ts";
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
function toWebhookDelivery(value: unknown, operation: string): WebhookDelivery {
  const delivery = toResource<Omit<WebhookDelivery, "subscriptionId" | "redeliveryOf">>(value, {
    operation,
    type: TYPE,
  });
  const relationships = (value as { relationships?: unknown }).relationships;
  const subscriptionId = relatedId(relationships, "subscription");
  const redeliveryOf = relatedId(relationships, "redeliveryOf");
  if (typeof subscriptionId !== "string") throw malformedAnswer(operation);
  if (redeliveryOf === undefined) throw malformedAnswer(operation);
  return { ...delivery, subscriptionId, redeliveryOf };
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
    ...listOperations((input, after, signal) =>
      readResourcePage(
        () =>
          api.GET("/api/platform/v1/webhook/deliveries", {
            params: { query: listQuery(input, after) },
            headers: jsonApiAccept,
            ...signalOption(signal),
          }),
        operation,
        (value) => toWebhookDelivery(value, operation),
      ),
    ),
    get: async (id, options) => {
      const of = "GET /webhook/deliveries/{id}";
      const answer = await readDocument(
        () =>
          api.GET("/api/platform/v1/webhook/deliveries/{id}", {
            params: { path: { id: requireId(id, "webhook delivery") } },
            headers: jsonApiAccept,
            ...signalOption(options?.signal),
          }),
        of,
      );
      return toWebhookDelivery(answer.data, of);
    },
    redeliver: async (id, options) => {
      const of = "POST /webhook/deliveries/{id}/redeliver";
      const answer = await readDocument(
        () =>
          api.POST("/api/platform/v1/webhook/deliveries/{id}/redeliver", {
            params: {
              path: { id: requireId(id, "webhook delivery") },
              header: idempotencyHeader(options),
            },
            headers: jsonApiAccept,
            ...signalOption(options?.signal),
          }),
        of,
      );
      return toWebhookDelivery(answer.data, of);
    },
  };
}

import { jsonApiAccept, listQuery, signalOption } from "@funduslabs/api-client";
import {
  answerOf,
  listOperations,
  malformedAnswer,
  readResourcePage,
  toPlatformError,
  toResource,
} from "../http/platformJsonApi.ts";
import { idempotencyHeader } from "../http/idempotencyHeader.ts";
import { readDocument } from "../http/readDocument.ts";
import { requireId } from "../http/requireId.ts";
import type { PlatformApi } from "../interfaces/PlatformApi.ts";
import type { VersionedWebhookSubscription } from "../interfaces/VersionedWebhookSubscription.ts";
import type { WebhookSecret } from "../interfaces/WebhookSecret.ts";
import type { WebhookSubscription } from "../interfaces/WebhookSubscription.ts";
import type { WebhookSubscriptionsResource } from "../interfaces/WebhookSubscriptionsResource.ts";

/** The JSON:API type of a subscription. */
const TYPE = "webhook-subscriptions";

/** The headers of a JSON:API write. */
const jsonApiWrite = { ...jsonApiAccept, "content-type": "application/vnd.api+json" } as const;

/**
 * The webhook subscriptions of the organisation (`/webhook/subscriptions`):
 * read, create, change, rotate the secret and delete. Reads and changes
 * return the `etag` the next change needs.
 */
export function createWebhookSubscriptionsResource(api: PlatformApi): WebhookSubscriptionsResource {
  const operation = "GET /webhook/subscriptions";
  /** The subscription of an answer and its `etag`; an answer without `ETag` is malformed. */
  const toVersioned = (
    answer: { readonly data: unknown; readonly etag: string | null },
    of: string,
  ): VersionedWebhookSubscription => {
    if (answer.etag === null) throw malformedAnswer(of);
    return {
      ...toResource<WebhookSubscription>(answer.data, { operation: of, type: TYPE }),
      etag: answer.etag,
    };
  };
  /** The subscription and the secret of an answer that shows it once. */
  const toSecret = (
    answer: { readonly data: unknown; readonly meta: unknown; readonly etag: string | null },
    of: string,
  ): WebhookSecret => {
    const { meta } = answer;
    if (typeof meta !== "object" || meta === null || !("secret" in meta) || typeof meta.secret !== "string") {
      throw malformedAnswer(of);
    }
    return { subscription: toVersioned(answer, of), secret: meta.secret };
  };
  return {
    ...listOperations((input, after, signal) =>
      readResourcePage(
        () =>
          api.GET("/api/platform/v1/webhook/subscriptions", {
            params: { query: listQuery(input, after) },
            headers: jsonApiAccept,
            ...signalOption(signal),
          }),
        operation,
        (value) => toResource<WebhookSubscription>(value, { operation, type: TYPE }),
      ),
    ),
    get: async (id, options) => {
      const of = "GET /webhook/subscriptions/{id}";
      const answer = await readDocument(
        () =>
          api.GET("/api/platform/v1/webhook/subscriptions/{id}", {
            params: { path: { id: requireId(id, "webhook subscription") } },
            headers: jsonApiAccept,
            ...signalOption(options?.signal),
          }),
        of,
      );
      return toVersioned(answer, of);
    },
    create: async (input, options) => {
      const of = "POST /webhook/subscriptions";
      const answer = await readDocument(
        () =>
          api.POST("/api/platform/v1/webhook/subscriptions", {
            params: { header: idempotencyHeader(options) },
            body: {
              data: {
                type: TYPE,
                attributes: {
                  url: input.url,
                  eventTypes: [...input.eventTypes],
                  ...(input.description === undefined ? {} : { description: input.description }),
                  ...(input.status === undefined ? {} : { status: input.status }),
                },
              },
            },
            headers: jsonApiWrite,
            ...signalOption(options?.signal),
          }),
        of,
      );
      return toSecret(answer, of);
    },
    update: async (id, { etag, eventTypes, ...attributes }, options) => {
      const of = "PATCH /webhook/subscriptions/{id}";
      const answer = await readDocument(
        () =>
          api.PATCH("/api/platform/v1/webhook/subscriptions/{id}", {
            params: { path: { id: requireId(id, "webhook subscription") }, header: { "If-Match": etag } },
            body: {
              data: {
                type: TYPE,
                id,
                attributes: {
                  ...attributes,
                  ...(eventTypes === undefined ? {} : { eventTypes: [...eventTypes] }),
                },
              },
            },
            headers: jsonApiWrite,
            ...signalOption(options?.signal),
          }),
        of,
      );
      return toVersioned(answer, of);
    },
    rotateSecret: async (id, options) => {
      const of = "POST /webhook/subscriptions/{id}/rotate-secret";
      const answer = await readDocument(
        () =>
          api.POST("/api/platform/v1/webhook/subscriptions/{id}/rotate-secret", {
            params: {
              path: { id: requireId(id, "webhook subscription") },
              header: idempotencyHeader(options),
            },
            headers: jsonApiAccept,
            ...signalOption(options?.signal),
          }),
        of,
      );
      return toSecret(answer, of);
    },
    delete: async (id, { etag }, options) => {
      const { error, response } = await answerOf(
        api.DELETE("/api/platform/v1/webhook/subscriptions/{id}", {
          params: { path: { id: requireId(id, "webhook subscription") }, header: { "If-Match": etag } },
          headers: jsonApiAccept,
          ...signalOption(options?.signal),
        }),
      );
      if (!response.ok) throw toPlatformError(response, error);
    },
  };
}

import { type ApiError, jsonApiAccept, listQuery, signalOption } from "@fundusstack/api-client";
import { err, type IResult, ok } from "@fundusstack/core";
import { answerOf } from "../http/answerOf.ts";
import { listOperations } from "../http/listOperations.ts";
import { malformedAnswer } from "../http/malformedAnswer.ts";
import { readResourcePage } from "../http/readResourcePage.ts";
import { toPlatformError } from "../http/toPlatformError.ts";
import { toResource } from "../http/toResource.ts";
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
  ): IResult<VersionedWebhookSubscription, ApiError> => {
    if (answer.etag === null) return err(malformedAnswer(of));
    const subscription = toResource<WebhookSubscription>(answer.data, { operation: of, type: TYPE });
    return subscription.isOk ? ok({ ...subscription.value, etag: answer.etag }) : subscription;
  };
  /** The subscription and the secret of an answer that shows it once. */
  const toSecret = (
    answer: { readonly data: unknown; readonly meta: unknown; readonly etag: string | null },
    of: string,
  ): IResult<WebhookSecret, ApiError> => {
    const { meta } = answer;
    if (typeof meta !== "object" || meta === null || !("secret" in meta) || typeof meta.secret !== "string") {
      return err(malformedAnswer(of));
    }
    const subscription = toVersioned(answer, of);
    return subscription.isOk ? ok({ subscription: subscription.value, secret: meta.secret }) : subscription;
  };
  return {
    ...listOperations(async (input, after, signal) => {
      const query = listQuery(input, after);
      if (!query.isOk) return query;
      return readResourcePage(
        () =>
          api.GET("/api/platform/v1/webhook/subscriptions", {
            params: { query: query.value },
            headers: jsonApiAccept,
            ...signalOption(signal),
          }),
        operation,
        (value) => toResource<WebhookSubscription>(value, { operation, type: TYPE }),
      );
    }),
    get: async (id, options) => {
      const checkedId = requireId(id, "webhook subscription");
      if (!checkedId.isOk) return checkedId;
      const of = "GET /webhook/subscriptions/{id}";
      const answer = await readDocument(
        () =>
          api.GET("/api/platform/v1/webhook/subscriptions/{id}", {
            params: { path: { id: checkedId.value } },
            headers: jsonApiAccept,
            ...signalOption(options?.signal),
          }),
        of,
      );
      return answer.isOk ? toVersioned(answer.value, of) : answer;
    },
    create: async (input, options) => {
      const of = "POST /webhook/subscriptions";
      const answer = await readDocument(
        () =>
          api.POST("/api/platform/v1/webhook/subscriptions", {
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
      return answer.isOk ? toSecret(answer.value, of) : answer;
    },
    update: async (id, { etag, eventTypes, ...attributes }, options) => {
      const checkedId = requireId(id, "webhook subscription");
      if (!checkedId.isOk) return checkedId;
      const of = "PATCH /webhook/subscriptions/{id}";
      const answer = await readDocument(
        () =>
          api.PATCH("/api/platform/v1/webhook/subscriptions/{id}", {
            params: { path: { id: checkedId.value }, header: { "If-Match": etag } },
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
      return answer.isOk ? toVersioned(answer.value, of) : answer;
    },
    rotateSecret: async (id, options) => {
      const checkedId = requireId(id, "webhook subscription");
      if (!checkedId.isOk) return checkedId;
      const of = "POST /webhook/subscriptions/{id}/rotate-secret";
      const answer = await readDocument(
        () =>
          api.POST("/api/platform/v1/webhook/subscriptions/{id}/rotate-secret", {
            params: { path: { id: checkedId.value } },
            headers: jsonApiAccept,
            ...signalOption(options?.signal),
          }),
        of,
      );
      return answer.isOk ? toSecret(answer.value, of) : answer;
    },
    delete: async (id, { etag }, options) => {
      const checkedId = requireId(id, "webhook subscription");
      if (!checkedId.isOk) return checkedId;
      const answered = await answerOf(
        api.DELETE("/api/platform/v1/webhook/subscriptions/{id}", {
          params: { path: { id: checkedId.value }, header: { "If-Match": etag } },
          headers: jsonApiAccept,
          ...signalOption(options?.signal),
        }),
      );
      if (!answered.isOk) return answered;
      const { error, response } = answered.value;
      return response.ok ? ok(undefined) : err(toPlatformError(response, error));
    },
  };
}

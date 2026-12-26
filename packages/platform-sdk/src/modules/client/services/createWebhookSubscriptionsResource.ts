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
import { readDocument } from "./readDocument.ts";
import { requireId } from "./requireId.ts";
import { sendWithoutContent } from "./sendWithoutContent.ts";
import type { IChangeRequest } from "../interfaces/IChangeRequest.ts";
import type { ICreateWebhookSubscriptionArgs } from "../interfaces/ICreateWebhookSubscriptionArgs.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";
import type { IUpdateWebhookSubscriptionArgs } from "../interfaces/IUpdateWebhookSubscriptionArgs.ts";
import type { IVersionedWebhookSubscription } from "../interfaces/IVersionedWebhookSubscription.ts";
import type { IWebhookSecret } from "../interfaces/IWebhookSecret.ts";
import type { IWebhookSubscriptionsResource } from "../interfaces/IWebhookSubscriptionsResource.ts";
import { webhookSubscriptionSchema } from "../schemas/webhookSubscriptionSchema.ts";

/** The JSON:API type of a subscription. */
const TYPE = "webhook-subscriptions";

/** The headers of a JSON:API write. */
const JSON_API_WRITE = { ...jsonApiAccept, "content-type": "application/vnd.api+json" } as const;

/**
 * The webhook subscriptions of the organisation (`/webhook-subscriptions`): read, create, change, rotate the secret, delete.
 * @param api - The platform API the requests go through.
 * @returns The resource; its reads and changes return the `etag` the next change needs.
 */
export function createWebhookSubscriptionsResource(api: IPlatformApi): IWebhookSubscriptionsResource {
  const operation = "GET /webhook-subscriptions";
  return {
    ...listOperations(async (input, after, signal) => {
      const query = listQuery(input, after);
      if (!query.isOk) return query;
      return readResourcePage(
        () =>
          api.GET("/api/platform/v1/webhook-subscriptions", {
            params: { query: query.value },
            headers: jsonApiAccept,
            ...signalOption(signal),
          }),
        operation,
        (value) => toResource(value, { operation, type: TYPE, schema: webhookSubscriptionSchema }),
      );
    }),
    get: (id, options) => getWebhookSubscription(api, id, options),
    create: (input, options) => createWebhookSubscription(api, input, options),
    update: (id, input, options) => updateWebhookSubscription(api, { id, input, options }),
    rotateSecret: (id, options) => rotateSecret(api, id, options),
    delete: (id, input, options) => deleteWebhookSubscription(api, { id, input, options }),
  };
}

/** The subscription of an answer and its `etag`; an answer without `ETag` is malformed. */
function toVersioned(
  answer: { readonly data: unknown; readonly etag: string | null },
  of: string,
): IResult<IVersionedWebhookSubscription, IApiError> {
  if (answer.etag === null) return err(malformedAnswer(of));
  const read = toResource(answer.data, { operation: of, type: TYPE, schema: webhookSubscriptionSchema });
  return read.isOk ? ok({ ...read.value, etag: answer.etag }) : read;
}

/** The subscription and the secret of an answer that shows it once. */
function toSecret(
  answer: { readonly data: unknown; readonly meta: unknown; readonly etag: string | null },
  of: string,
): IResult<IWebhookSecret, IApiError> {
  const secret = fieldOf(answer.meta, "credential");
  if (typeof secret !== "string") return err(malformedAnswer(of));
  const subscription = toVersioned(answer, of);
  return subscription.isOk ? ok({ subscription: subscription.value, secret }) : subscription;
}

/** `GET /webhook-subscriptions/{id}`: one subscription, with its `etag`. */
async function getWebhookSubscription(
  api: IPlatformApi,
  id: string,
  options: IRequestSettings | undefined,
): Promise<IResult<IVersionedWebhookSubscription, IApiError>> {
  const checkedId = requireId(id, "webhook subscription");
  if (!checkedId.isOk) return checkedId;
  const of = "GET /webhook-subscriptions/{id}";
  const answer = await readDocument(
    () =>
      api.GET("/api/platform/v1/webhook-subscriptions/{id}", {
        params: { path: { id: checkedId.value } },
        headers: jsonApiAccept,
        ...signalOption(options?.signal),
      }),
    of,
  );
  return answer.isOk ? toVersioned(answer.value, of) : answer;
}

/** `POST /webhook-subscriptions`: the new subscription and its signing secret. */
async function createWebhookSubscription(
  api: IPlatformApi,
  input: ICreateWebhookSubscriptionArgs,
  options: IRequestSettings | undefined,
): Promise<IResult<IWebhookSecret, IApiError>> {
  const of = "POST /webhook-subscriptions";
  const answer = await readDocument(
    () =>
      api.POST("/api/platform/v1/webhook-subscriptions", {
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
        headers: JSON_API_WRITE,
        ...signalOption(options?.signal),
      }),
    of,
  );
  return answer.isOk ? toSecret(answer.value, of) : answer;
}

/** `PATCH /webhook-subscriptions/{id}` with `If-Match`: changes, disables or enables a subscription. */
async function updateWebhookSubscription(
  api: IPlatformApi,
  request: IChangeRequest<IUpdateWebhookSubscriptionArgs>,
): Promise<IResult<IVersionedWebhookSubscription, IApiError>> {
  const { id, options } = request;
  const { etag, eventTypes, ...attributes } = request.input;
  const checkedId = requireId(id, "webhook subscription");
  if (!checkedId.isOk) return checkedId;
  const of = "PATCH /webhook-subscriptions/{id}";
  const answer = await readDocument(
    () =>
      api.PATCH("/api/platform/v1/webhook-subscriptions/{id}", {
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
        headers: JSON_API_WRITE,
        ...signalOption(options?.signal),
      }),
    of,
  );
  return answer.isOk ? toVersioned(answer.value, of) : answer;
}

/** `POST /webhook-subscriptions/{id}/rotate-secret`: a new signing secret. */
async function rotateSecret(
  api: IPlatformApi,
  id: string,
  options: IRequestSettings | undefined,
): Promise<IResult<IWebhookSecret, IApiError>> {
  const checkedId = requireId(id, "webhook subscription");
  if (!checkedId.isOk) return checkedId;
  const of = "POST /webhook-subscriptions/{id}/rotate-secret";
  const answer = await readDocument(
    () =>
      api.POST("/api/platform/v1/webhook-subscriptions/{id}/rotate-secret", {
        params: { path: { id: checkedId.value } },
        headers: jsonApiAccept,
        ...signalOption(options?.signal),
      }),
    of,
  );
  return answer.isOk ? toSecret(answer.value, of) : answer;
}

/** `DELETE /webhook-subscriptions/{id}` with `If-Match`: the subscription and its delivery log. */
async function deleteWebhookSubscription(
  api: IPlatformApi,
  request: IChangeRequest<{ readonly etag: string }>,
): Promise<IResult<void, IApiError>> {
  const checkedId = requireId(request.id, "webhook subscription");
  if (!checkedId.isOk) return checkedId;
  return sendWithoutContent(() =>
    api.DELETE("/api/platform/v1/webhook-subscriptions/{id}", {
      params: { path: { id: checkedId.value }, header: { "If-Match": request.input.etag } },
      headers: jsonApiAccept,
      ...signalOption(request.options?.signal),
    }),
  );
}

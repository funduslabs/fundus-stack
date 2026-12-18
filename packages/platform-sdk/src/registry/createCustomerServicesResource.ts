import { type ApiError, jsonApiAccept, listQuery, signalOption } from "@fundusstack/api-client";
import { err, type IResult, ok } from "@fundusstack/core";
import { answerOf } from "../http/answerOf.ts";
import { listOperations } from "../http/listOperations.ts";
import { malformedAnswer } from "../http/malformedAnswer.ts";
import { readResourcePage } from "../http/readResourcePage.ts";
import { toPlatformError } from "../http/toPlatformError.ts";
import { readDocument } from "../http/readDocument.ts";
import { requireId } from "../http/requireId.ts";
import { toCustomerService } from "../http/toCustomerService.ts";
import type { CustomerServicesResource } from "../interfaces/CustomerServicesResource.ts";
import type { PlatformApi } from "../interfaces/PlatformApi.ts";
import type { VersionedCustomerService } from "../interfaces/VersionedCustomerService.ts";

/** The JSON:API type of a customer service. */
const TYPE = "customer-services";

/** The headers of a JSON:API write. */
const jsonApiWrite = { ...jsonApiAccept, "content-type": "application/vnd.api+json" } as const;

/** The relationship `serviceAccount` of a write; absent when the input leaves it alone. */
function serviceAccountOf(
  serviceAccountId: string | null | undefined,
): IResult<
  { relationships?: { serviceAccount: { data: { type: "service-accounts"; id: string } | null } } },
  ApiError
> {
  if (serviceAccountId === undefined) return ok({});
  if (serviceAccountId === null) return ok({ relationships: { serviceAccount: { data: null } } });
  const id = requireId(serviceAccountId, "service account");
  if (!id.isOk) return id;
  return ok({ relationships: { serviceAccount: { data: { type: "service-accounts", id: id.value } } } });
}

/**
 * The customer services of the organisation (`/organization/customer-services`):
 * read, register, change and delete. Reads and changes return the `etag` the
 * next change needs.
 */
export function createCustomerServicesResource(api: PlatformApi): CustomerServicesResource {
  const operation = "GET /organization/customer-services";
  /** The customer service of an answer and its `etag`; an answer without `ETag` is malformed. */
  const toVersioned = (
    answer: { readonly data: unknown; readonly etag: string | null },
    of: string,
  ): IResult<VersionedCustomerService, ApiError> => {
    if (answer.etag === null) return err(malformedAnswer(of));
    const customerService = toCustomerService(answer.data, of);
    return customerService.isOk ? ok({ ...customerService.value, etag: answer.etag }) : customerService;
  };
  return {
    ...listOperations(async (input, after, signal) => {
      const query = listQuery(input, after);
      if (!query.isOk) return query;
      return readResourcePage(
        () =>
          api.GET("/api/platform/v1/organization/customer-services", {
            params: { query: query.value },
            headers: jsonApiAccept,
            ...signalOption(signal),
          }),
        operation,
        (value) => toCustomerService(value, operation),
      );
    }),
    get: async (id, options) => {
      const checkedId = requireId(id, "customer service");
      if (!checkedId.isOk) return checkedId;
      const of = "GET /organization/customer-services/{id}";
      const answer = await readDocument(
        () =>
          api.GET("/api/platform/v1/organization/customer-services/{id}", {
            params: { path: { id: checkedId.value } },
            headers: jsonApiAccept,
            ...signalOption(options?.signal),
          }),
        of,
      );
      return answer.isOk ? toVersioned(answer.value, of) : answer;
    },
    create: async (input, options) => {
      const of = "POST /organization/customer-services";
      const serviceAccount = serviceAccountOf(input.serviceAccountId);
      if (!serviceAccount.isOk) return serviceAccount;
      const answer = await readDocument(
        () =>
          api.POST("/api/platform/v1/organization/customer-services", {
            body: {
              data: {
                type: TYPE,
                attributes: {
                  slug: input.slug,
                  ...(input.name === undefined ? {} : { name: input.name }),
                  url: input.url,
                  certificateAuthority: input.certificateAuthority,
                  ...(input.status === undefined ? {} : { status: input.status }),
                },
                ...serviceAccount.value,
              },
            },
            headers: jsonApiWrite,
            ...signalOption(options?.signal),
          }),
        of,
      );
      return answer.isOk ? toVersioned(answer.value, of) : answer;
    },
    update: async (id, { etag, serviceAccountId, ...attributes }, options) => {
      const checkedId = requireId(id, "customer service");
      if (!checkedId.isOk) return checkedId;
      const of = "PATCH /organization/customer-services/{id}";
      const serviceAccount = serviceAccountOf(serviceAccountId);
      if (!serviceAccount.isOk) return serviceAccount;
      const answer = await readDocument(
        () =>
          api.PATCH("/api/platform/v1/organization/customer-services/{id}", {
            params: { path: { id: checkedId.value }, header: { "If-Match": etag } },
            body: { data: { type: TYPE, id, attributes, ...serviceAccount.value } },
            headers: jsonApiWrite,
            ...signalOption(options?.signal),
          }),
        of,
      );
      return answer.isOk ? toVersioned(answer.value, of) : answer;
    },
    delete: async (id, { etag }, options) => {
      const checkedId = requireId(id, "customer service");
      if (!checkedId.isOk) return checkedId;
      const answered = await answerOf(
        api.DELETE("/api/platform/v1/organization/customer-services/{id}", {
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

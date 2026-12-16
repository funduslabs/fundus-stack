import { jsonApiAccept, listQuery, signalOption } from "@fundusstack/api-client";
import {
  answerOf,
  listOperations,
  malformedAnswer,
  readResourcePage,
  toPlatformError,
} from "../http/platformJsonApi.ts";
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
function serviceAccountOf(serviceAccountId: string | null | undefined) {
  if (serviceAccountId === undefined) return {};
  const data =
    serviceAccountId === null
      ? null
      : { type: "service-accounts" as const, id: requireId(serviceAccountId, "service account") };
  return { relationships: { serviceAccount: { data } } };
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
  ): VersionedCustomerService => {
    if (answer.etag === null) throw malformedAnswer(of);
    return {
      ...toCustomerService(answer.data, of),
      etag: answer.etag,
    };
  };
  return {
    ...listOperations((input, after, signal) =>
      readResourcePage(
        () =>
          api.GET("/api/platform/v1/organization/customer-services", {
            params: { query: listQuery(input, after) },
            headers: jsonApiAccept,
            ...signalOption(signal),
          }),
        operation,
        (value) => toCustomerService(value, operation),
      ),
    ),
    get: async (id, options) => {
      const of = "GET /organization/customer-services/{id}";
      const answer = await readDocument(
        () =>
          api.GET("/api/platform/v1/organization/customer-services/{id}", {
            params: { path: { id: requireId(id, "customer service") } },
            headers: jsonApiAccept,
            ...signalOption(options?.signal),
          }),
        of,
      );
      return toVersioned(answer, of);
    },
    create: async (input, options) => {
      const of = "POST /organization/customer-services";
      const answer = await readDocument(
        () =>
          api.POST("/api/platform/v1/organization/customer-services", {
            body: {
              data: {
                type: TYPE,
                attributes: {
                  slug: input.slug,
                  url: input.url,
                  certificateAuthority: input.certificateAuthority,
                  ...(input.status === undefined ? {} : { status: input.status }),
                },
                ...serviceAccountOf(input.serviceAccountId),
              },
            },
            headers: jsonApiWrite,
            ...signalOption(options?.signal),
          }),
        of,
      );
      return toVersioned(answer, of);
    },
    update: async (id, { etag, serviceAccountId, ...attributes }, options) => {
      const of = "PATCH /organization/customer-services/{id}";
      const answer = await readDocument(
        () =>
          api.PATCH("/api/platform/v1/organization/customer-services/{id}", {
            params: { path: { id: requireId(id, "customer service") }, header: { "If-Match": etag } },
            body: { data: { type: TYPE, id, attributes, ...serviceAccountOf(serviceAccountId) } },
            headers: jsonApiWrite,
            ...signalOption(options?.signal),
          }),
        of,
      );
      return toVersioned(answer, of);
    },
    delete: async (id, { etag }, options) => {
      const { error, response } = await answerOf(
        api.DELETE("/api/platform/v1/organization/customer-services/{id}", {
          params: { path: { id: requireId(id, "customer service") }, header: { "If-Match": etag } },
          headers: jsonApiAccept,
          ...signalOption(options?.signal),
        }),
      );
      if (!response.ok) throw toPlatformError(response, error);
    },
  };
}

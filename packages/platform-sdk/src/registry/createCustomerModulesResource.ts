import { jsonApiAccept, listQuery, signalOption } from "@fundusstack/api-client";
import {
  answerOf,
  listOperations,
  malformedAnswer,
  readResourcePage,
  toPlatformError,
  toResource,
} from "../http/platformJsonApi.ts";
import { readDocument } from "../http/readDocument.ts";
import { requireId } from "../http/requireId.ts";
import type { CustomerModule } from "../interfaces/CustomerModule.ts";
import type { CustomerModulesResource } from "../interfaces/CustomerModulesResource.ts";
import type { PlatformApi } from "../interfaces/PlatformApi.ts";
import type { VersionedCustomerModule } from "../interfaces/VersionedCustomerModule.ts";

/** The JSON:API type of a customer module. */
const TYPE = "customer-modules";

/** The headers of a JSON:API write. */
const jsonApiWrite = { ...jsonApiAccept, "content-type": "application/vnd.api+json" } as const;

/**
 * The customer modules of the organisation (`/organization/customer-modules`):
 * read, register, change and delete. Reads and changes return the `etag` the
 * next change needs.
 */
export function createCustomerModulesResource(api: PlatformApi): CustomerModulesResource {
  const operation = "GET /organization/customer-modules";
  /** The customer module of an answer and its `etag`; an answer without `ETag` is malformed. */
  const toVersioned = (
    answer: { readonly data: unknown; readonly etag: string | null },
    of: string,
  ): VersionedCustomerModule => {
    if (answer.etag === null) throw malformedAnswer(of);
    return {
      ...toResource<CustomerModule>(answer.data, { operation: of, type: TYPE }),
      etag: answer.etag,
    };
  };
  return {
    ...listOperations((input, after, signal) =>
      readResourcePage(
        () =>
          api.GET("/api/platform/v1/organization/customer-modules", {
            params: { query: listQuery(input, after) },
            headers: jsonApiAccept,
            ...signalOption(signal),
          }),
        operation,
        (value) => toResource<CustomerModule>(value, { operation, type: TYPE }),
      ),
    ),
    get: async (id, options) => {
      const of = "GET /organization/customer-modules/{id}";
      const answer = await readDocument(
        () =>
          api.GET("/api/platform/v1/organization/customer-modules/{id}", {
            params: { path: { id: requireId(id, "customer module") } },
            headers: jsonApiAccept,
            ...signalOption(options?.signal),
          }),
        of,
      );
      return toVersioned(answer, of);
    },
    create: async (input, options) => {
      const of = "POST /organization/customer-modules";
      const answer = await readDocument(
        () =>
          api.POST("/api/platform/v1/organization/customer-modules", {
            body: {
              data: {
                type: TYPE,
                attributes: {
                  slug: input.slug,
                  name: input.name,
                  ...(input.description === undefined ? {} : { description: input.description }),
                  url: input.url,
                  ...(input.status === undefined ? {} : { status: input.status }),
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
    update: async (id, { etag, ...attributes }, options) => {
      const of = "PATCH /organization/customer-modules/{id}";
      const answer = await readDocument(
        () =>
          api.PATCH("/api/platform/v1/organization/customer-modules/{id}", {
            params: { path: { id: requireId(id, "customer module") }, header: { "If-Match": etag } },
            body: { data: { type: TYPE, id, attributes } },
            headers: jsonApiWrite,
            ...signalOption(options?.signal),
          }),
        of,
      );
      return toVersioned(answer, of);
    },
    delete: async (id, { etag }, options) => {
      const { error, response } = await answerOf(
        api.DELETE("/api/platform/v1/organization/customer-modules/{id}", {
          params: { path: { id: requireId(id, "customer module") }, header: { "If-Match": etag } },
          headers: jsonApiAccept,
          ...signalOption(options?.signal),
        }),
      );
      if (!response.ok) throw toPlatformError(response, error);
    },
  };
}

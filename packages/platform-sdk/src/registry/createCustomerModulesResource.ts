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
  ): IResult<VersionedCustomerModule, ApiError> => {
    if (answer.etag === null) return err(malformedAnswer(of));
    const resource = toResource<CustomerModule>(answer.data, { operation: of, type: TYPE });
    return resource.isOk ? ok({ ...resource.value, etag: answer.etag }) : resource;
  };
  return {
    ...listOperations(async (input, after, signal) => {
      const query = listQuery(input, after);
      if (!query.isOk) return query;
      return readResourcePage(
        () =>
          api.GET("/api/platform/v1/organization/customer-modules", {
            params: { query: query.value },
            headers: jsonApiAccept,
            ...signalOption(signal),
          }),
        operation,
        (value) => toResource<CustomerModule>(value, { operation, type: TYPE }),
      );
    }),
    get: async (id, options) => {
      const checkedId = requireId(id, "customer module");
      if (!checkedId.isOk) return checkedId;
      const of = "GET /organization/customer-modules/{id}";
      const answer = await readDocument(
        () =>
          api.GET("/api/platform/v1/organization/customer-modules/{id}", {
            params: { path: { id: checkedId.value } },
            headers: jsonApiAccept,
            ...signalOption(options?.signal),
          }),
        of,
      );
      return answer.isOk ? toVersioned(answer.value, of) : answer;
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
      return answer.isOk ? toVersioned(answer.value, of) : answer;
    },
    update: async (id, { etag, ...attributes }, options) => {
      const checkedId = requireId(id, "customer module");
      if (!checkedId.isOk) return checkedId;
      const of = "PATCH /organization/customer-modules/{id}";
      const answer = await readDocument(
        () =>
          api.PATCH("/api/platform/v1/organization/customer-modules/{id}", {
            params: { path: { id: checkedId.value }, header: { "If-Match": etag } },
            body: { data: { type: TYPE, id, attributes } },
            headers: jsonApiWrite,
            ...signalOption(options?.signal),
          }),
        of,
      );
      return answer.isOk ? toVersioned(answer.value, of) : answer;
    },
    delete: async (id, { etag }, options) => {
      const checkedId = requireId(id, "customer module");
      if (!checkedId.isOk) return checkedId;
      const answered = await answerOf(
        api.DELETE("/api/platform/v1/organization/customer-modules/{id}", {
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

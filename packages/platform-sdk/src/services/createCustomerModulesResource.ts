import { type IApiError, jsonApiAccept, listQuery, signalOption } from "@fundusstack/api-client";
import { err, type IResult, ok } from "@fundusstack/core";
import { answerOf } from "./answerOf.ts";
import { listOperations } from "./listOperations.ts";
import { malformedAnswer } from "../errors/malformedAnswer.ts";
import { readResourcePage } from "./readResourcePage.ts";
import { toPlatformError } from "../errors/toPlatformError.ts";
import { toResource } from "./toResource.ts";
import { readDocument } from "./readDocument.ts";
import { requireId } from "./requireId.ts";
import type { ICustomerModule } from "../interfaces/ICustomerModule.ts";
import type { ICustomerModulesResource } from "../interfaces/ICustomerModulesResource.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";
import type { IVersionedCustomerModule } from "../interfaces/IVersionedCustomerModule.ts";

/** The JSON:API type of a customer module. */
const TYPE = "customer-modules";

/** The headers of a JSON:API write. */
const JSON_API_WRITE = { ...jsonApiAccept, "content-type": "application/vnd.api+json" } as const;

/**
 * The customer modules of the organisation (`/organization/customer-modules`):
 * read, register, change and delete. Reads and changes return the `etag` the
 * next change needs.
 */
export function createCustomerModulesResource(api: IPlatformApi): ICustomerModulesResource {
  const operation = "GET /organization/customer-modules";
  /** The customer module of an answer and its `etag`; an answer without `ETag` is malformed. */
  const toVersioned = (
    answer: { readonly data: unknown; readonly etag: string | null },
    of: string,
  ): IResult<IVersionedCustomerModule, IApiError> => {
    if (answer.etag === null) return err(malformedAnswer(of));
    const resource = toResource<ICustomerModule>(answer.data, { operation: of, type: TYPE });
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
        (value) => toResource<ICustomerModule>(value, { operation, type: TYPE }),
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
            headers: JSON_API_WRITE,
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
            headers: JSON_API_WRITE,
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

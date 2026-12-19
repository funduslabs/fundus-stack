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
import type { ILocalModule } from "../interfaces/ILocalModule.ts";
import type { ILocalModulesResource } from "../interfaces/ILocalModulesResource.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";
import type { IVersionedLocalModule } from "../interfaces/IVersionedLocalModule.ts";

/** The JSON:API type of a local module. */
const TYPE = "local-modules";

/** The headers of a JSON:API write. */
const JSON_API_WRITE = { ...jsonApiAccept, "content-type": "application/vnd.api+json" } as const;

/**
 * The local modules of the signed-in user (`/auth/local-modules`): list,
 * enter, change and delete. Writes return the `etag` the next change needs.
 */
export function createLocalModulesResource(api: IPlatformApi): ILocalModulesResource {
  const operation = "GET /auth/local-modules";
  /** The local module of an answer and its `etag`; an answer without `ETag` is malformed. */
  const toVersioned = (
    answer: { readonly data: unknown; readonly etag: string | null },
    of: string,
  ): IResult<IVersionedLocalModule, IApiError> => {
    if (answer.etag === null) return err(malformedAnswer(of));
    const resource = toResource<ILocalModule>(answer.data, { operation: of, type: TYPE });
    return resource.isOk ? ok({ ...resource.value, etag: answer.etag }) : resource;
  };
  return {
    ...listOperations(async (input, after, signal) => {
      const query = listQuery(input, after);
      if (!query.isOk) return query;
      return readResourcePage(
        () =>
          api.GET("/api/platform/v1/auth/local-modules", {
            params: { query: query.value },
            headers: jsonApiAccept,
            ...signalOption(signal),
          }),
        operation,
        (value) => toResource<ILocalModule>(value, { operation, type: TYPE }),
      );
    }),
    create: async (input, options) => {
      const of = "POST /auth/local-modules";
      const answer = await readDocument(
        () =>
          api.POST("/api/platform/v1/auth/local-modules", {
            body: {
              data: {
                type: TYPE,
                attributes: {
                  slug: input.slug,
                  url: input.url,
                  ...(input.isEnabled === undefined ? {} : { isEnabled: input.isEnabled }),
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
      const checkedId = requireId(id, "local module");
      if (!checkedId.isOk) return checkedId;
      const of = "PATCH /auth/local-modules/{id}";
      const answer = await readDocument(
        () =>
          api.PATCH("/api/platform/v1/auth/local-modules/{id}", {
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
      const checkedId = requireId(id, "local module");
      if (!checkedId.isOk) return checkedId;
      const answered = await answerOf(
        api.DELETE("/api/platform/v1/auth/local-modules/{id}", {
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

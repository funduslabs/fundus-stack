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
import type { LocalModule } from "../interfaces/LocalModule.ts";
import type { LocalModulesResource } from "../interfaces/LocalModulesResource.ts";
import type { PlatformApi } from "../interfaces/PlatformApi.ts";
import type { VersionedLocalModule } from "../interfaces/VersionedLocalModule.ts";

/** The JSON:API type of a local module. */
const TYPE = "local-modules";

/** The headers of a JSON:API write. */
const jsonApiWrite = { ...jsonApiAccept, "content-type": "application/vnd.api+json" } as const;

/**
 * The local modules of the signed-in user (`/auth/local-modules`): list,
 * enter, change and delete. Writes return the `etag` the next change needs.
 */
export function createLocalModulesResource(api: PlatformApi): LocalModulesResource {
  const operation = "GET /auth/local-modules";
  /** The local module of an answer and its `etag`; an answer without `ETag` is malformed. */
  const toVersioned = (
    answer: { readonly data: unknown; readonly etag: string | null },
    of: string,
  ): VersionedLocalModule => {
    if (answer.etag === null) throw malformedAnswer(of);
    return {
      ...toResource<LocalModule>(answer.data, { operation: of, type: TYPE }),
      etag: answer.etag,
    };
  };
  return {
    ...listOperations((input, after, signal) =>
      readResourcePage(
        () =>
          api.GET("/api/platform/v1/auth/local-modules", {
            params: { query: listQuery(input, after) },
            headers: jsonApiAccept,
            ...signalOption(signal),
          }),
        operation,
        (value) => toResource<LocalModule>(value, { operation, type: TYPE }),
      ),
    ),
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
                  ...(input.enabled === undefined ? {} : { enabled: input.enabled }),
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
      const of = "PATCH /auth/local-modules/{id}";
      const answer = await readDocument(
        () =>
          api.PATCH("/api/platform/v1/auth/local-modules/{id}", {
            params: { path: { id: requireId(id, "local module") }, header: { "If-Match": etag } },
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
        api.DELETE("/api/platform/v1/auth/local-modules/{id}", {
          params: { path: { id: requireId(id, "local module") }, header: { "If-Match": etag } },
          headers: jsonApiAccept,
          ...signalOption(options?.signal),
        }),
      );
      if (!response.ok) throw toPlatformError(response, error);
    },
  };
}

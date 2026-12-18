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
import type { GatewayRoute } from "../interfaces/GatewayRoute.ts";
import type { GatewayRoutesResource } from "../interfaces/GatewayRoutesResource.ts";
import type { PlatformApi } from "../interfaces/PlatformApi.ts";
import type { VersionedGatewayRoute } from "../interfaces/VersionedGatewayRoute.ts";

/** The JSON:API type of a gateway route. */
const TYPE = "gateway-routes";

/** The headers of a JSON:API write. */
const jsonApiWrite = { ...jsonApiAccept, "content-type": "application/vnd.api+json" } as const;

/**
 * The gateway routes of the calling service (`/gateway-routes`): read,
 * register, change, switch and delete. Reads and changes return the `etag`
 * the next change needs.
 */
export function createGatewayRoutesResource(api: PlatformApi): GatewayRoutesResource {
  const operation = "GET /gateway-routes";
  const toGatewayRoute = (value: unknown, of: string): IResult<GatewayRoute, ApiError> =>
    toResource<GatewayRoute>(value, { operation: of, type: TYPE });
  /** The route of an answer and its `etag`; an answer without `ETag` is malformed. */
  const toVersioned = (
    answer: { readonly data: unknown; readonly etag: string | null },
    of: string,
  ): IResult<VersionedGatewayRoute, ApiError> => {
    if (answer.etag === null) return err(malformedAnswer(of));
    const route = toGatewayRoute(answer.data, of);
    return route.isOk ? ok({ ...route.value, etag: answer.etag }) : route;
  };
  return {
    ...listOperations(async (input, after, signal) => {
      const query = listQuery(input, after);
      if (!query.isOk) return query;
      return readResourcePage(
        () =>
          api.GET("/api/platform/v1/gateway-routes", {
            params: { query: query.value },
            headers: jsonApiAccept,
            ...signalOption(signal),
          }),
        operation,
        (value) => toGatewayRoute(value, operation),
      );
    }),
    get: async (id, options) => {
      const checkedId = requireId(id, "gateway route");
      if (!checkedId.isOk) return checkedId;
      const of = "GET /gateway-routes/{id}";
      const answer = await readDocument(
        () =>
          api.GET("/api/platform/v1/gateway-routes/{id}", {
            params: { path: { id: checkedId.value } },
            headers: jsonApiAccept,
            ...signalOption(options?.signal),
          }),
        of,
      );
      return answer.isOk ? toVersioned(answer.value, of) : answer;
    },
    create: async (input, options) => {
      const of = "POST /gateway-routes";
      const answer = await readDocument(
        () =>
          api.POST("/api/platform/v1/gateway-routes", {
            body: {
              data: {
                type: TYPE,
                attributes: {
                  target: input.target,
                  url: input.url,
                  ...(input.certificateAuthority === undefined
                    ? {}
                    : { certificateAuthority: input.certificateAuthority }),
                  ...(input.isEnabled === undefined ? {} : { isEnabled: input.isEnabled }),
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
      const checkedId = requireId(id, "gateway route");
      if (!checkedId.isOk) return checkedId;
      const of = "PATCH /gateway-routes/{id}";
      const answer = await readDocument(
        () =>
          api.PATCH("/api/platform/v1/gateway-routes/{id}", {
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
      const checkedId = requireId(id, "gateway route");
      if (!checkedId.isOk) return checkedId;
      const answered = await answerOf(
        api.DELETE("/api/platform/v1/gateway-routes/{id}", {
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

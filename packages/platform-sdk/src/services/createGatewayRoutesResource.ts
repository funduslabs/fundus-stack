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
import type { IGatewayRoute } from "../interfaces/IGatewayRoute.ts";
import type { IGatewayRoutesResource } from "../interfaces/IGatewayRoutesResource.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";
import type { IVersionedGatewayRoute } from "../interfaces/IVersionedGatewayRoute.ts";

/** The JSON:API type of a gateway route. */
const TYPE = "gateway-routes";

/** The headers of a JSON:API write. */
const JSON_API_WRITE = { ...jsonApiAccept, "content-type": "application/vnd.api+json" } as const;

/**
 * The gateway routes of the calling service (`/gateway-routes`): read,
 * register, change, switch and delete. Reads and changes return the `etag`
 * the next change needs.
 */
export function createGatewayRoutesResource(api: IPlatformApi): IGatewayRoutesResource {
  const operation = "GET /gateway-routes";
  const toGatewayRoute = (value: unknown, of: string): IResult<IGatewayRoute, IApiError> =>
    toResource<IGatewayRoute>(value, { operation: of, type: TYPE });
  /** The route of an answer and its `etag`; an answer without `ETag` is malformed. */
  const toVersioned = (
    answer: { readonly data: unknown; readonly etag: string | null },
    of: string,
  ): IResult<IVersionedGatewayRoute, IApiError> => {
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
            headers: JSON_API_WRITE,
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
            headers: JSON_API_WRITE,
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

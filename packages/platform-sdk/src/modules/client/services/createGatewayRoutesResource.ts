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
import { readDocument } from "./readDocument.ts";
import { requireId } from "./requireId.ts";
import { sendWithoutContent } from "./sendWithoutContent.ts";
import type { IChangeRequest } from "../interfaces/IChangeRequest.ts";
import type { ICreateGatewayRouteArgs } from "../interfaces/ICreateGatewayRouteArgs.ts";
import type { IGatewayRoute } from "../interfaces/IGatewayRoute.ts";
import type { IGatewayRoutesResource } from "../interfaces/IGatewayRoutesResource.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";
import type { IUpdateGatewayRouteArgs } from "../interfaces/IUpdateGatewayRouteArgs.ts";
import type { IVersionedGatewayRoute } from "../interfaces/IVersionedGatewayRoute.ts";
import { gatewayRouteSchema } from "../schemas/gatewayRouteSchema.ts";

/** The JSON:API type of a gateway route. */
const TYPE = "gateway-routes";

/** The headers of a JSON:API write. */
const JSON_API_WRITE = { ...jsonApiAccept, "content-type": "application/vnd.api+json" } as const;

/**
 * The gateway routes of the calling service (`/gateway-routes`): read,
 * register, change, switch and delete. Reads and changes return the `etag`
 * the next change needs.
 *
 * @param api - The platform API the requests go through.
 * @returns The gateway routes resource.
 */
export function createGatewayRoutesResource(api: IPlatformApi): IGatewayRoutesResource {
  const operation = "GET /gateway-routes";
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
    get: (id, options) => getGatewayRoute(api, id, options),
    create: (input, options) => createGatewayRoute(api, input, options),
    update: (id, input, options) => updateGatewayRoute(api, { id, input, options }),
    delete: (id, input, options) => deleteGatewayRoute(api, { id, input, options }),
  };
}

/** A `gateway-routes` resource object as a route. */
function toGatewayRoute(value: unknown, of: string): IResult<IGatewayRoute, IApiError> {
  return toResource(value, { operation: of, type: TYPE, schema: gatewayRouteSchema });
}

/** The route of an answer and its `etag`; an answer without `ETag` is malformed. */
function toVersioned(
  answer: { readonly data: unknown; readonly etag: string | null },
  of: string,
): IResult<IVersionedGatewayRoute, IApiError> {
  if (answer.etag === null) return err(malformedAnswer(of));
  const route = toGatewayRoute(answer.data, of);
  return route.isOk ? ok({ ...route.value, etag: answer.etag }) : route;
}

/** `GET /gateway-routes/{id}`: one route, with its `etag`. */
async function getGatewayRoute(
  api: IPlatformApi,
  id: string,
  options: IRequestSettings | undefined,
): Promise<IResult<IVersionedGatewayRoute, IApiError>> {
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
}

/** `POST /gateway-routes`: registers a route. */
async function createGatewayRoute(
  api: IPlatformApi,
  input: ICreateGatewayRouteArgs,
  options: IRequestSettings | undefined,
): Promise<IResult<IVersionedGatewayRoute, IApiError>> {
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
}

/** `PATCH /gateway-routes/{id}` with `If-Match`: changes or switches a route. */
async function updateGatewayRoute(
  api: IPlatformApi,
  request: IChangeRequest<IUpdateGatewayRouteArgs>,
): Promise<IResult<IVersionedGatewayRoute, IApiError>> {
  const { id, options } = request;
  const { etag, ...attributes } = request.input;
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
}

/** `DELETE /gateway-routes/{id}` with `If-Match`. */
async function deleteGatewayRoute(
  api: IPlatformApi,
  request: IChangeRequest<{ readonly etag: string }>,
): Promise<IResult<void, IApiError>> {
  const checkedId = requireId(request.id, "gateway route");
  if (!checkedId.isOk) return checkedId;
  return sendWithoutContent(() =>
    api.DELETE("/api/platform/v1/gateway-routes/{id}", {
      params: { path: { id: checkedId.value }, header: { "If-Match": request.input.etag } },
      headers: jsonApiAccept,
      ...signalOption(request.options?.signal),
    }),
  );
}

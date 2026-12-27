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
import type { ICreateProxyRouteArgs } from "../interfaces/ICreateProxyRouteArgs.ts";
import type { IProxyRoute } from "../interfaces/IProxyRoute.ts";
import type { IProxyRoutesResource } from "../interfaces/IProxyRoutesResource.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";
import type { IUpdateProxyRouteArgs } from "../interfaces/IUpdateProxyRouteArgs.ts";
import type { IVersionedProxyRoute } from "../interfaces/IVersionedProxyRoute.ts";
import { proxyRouteSchema } from "../schemas/proxyRouteSchema.ts";

/** The JSON:API type of a proxy route. */
const TYPE = "proxy-routes";

/** The headers of a JSON:API write. */
const JSON_API_WRITE = { ...jsonApiAccept, "content-type": "application/vnd.api+json" } as const;

/**
 * The proxy routes of the calling service (`/proxy-routes`): read,
 * register, change, switch and delete. Reads and changes return the `etag`
 * the next change needs.
 *
 * @param api - The platform API the requests go through.
 * @returns The proxy routes resource.
 */
export function createProxyRoutesResource(api: IPlatformApi): IProxyRoutesResource {
  const operation = "GET /proxy-routes";
  return {
    ...listOperations(async (input, after, signal) => {
      const query = listQuery(input, after);
      if (!query.isOk) return query;
      return readResourcePage(
        () =>
          api.GET("/api/platform/v1/proxy-routes", {
            params: { query: query.value },
            headers: jsonApiAccept,
            ...signalOption(signal),
          }),
        operation,
        (value) => toProxyRoute(value, operation),
      );
    }),
    get: (id, options) => getProxyRoute(api, id, options),
    create: (input, options) => createProxyRoute(api, input, options),
    update: (id, input, options) => updateProxyRoute(api, { id, input, options }),
    delete: (id, input, options) => deleteProxyRoute(api, { id, input, options }),
  };
}

/** A `proxy-routes` resource object as a route. */
function toProxyRoute(value: unknown, of: string): IResult<IProxyRoute, IApiError> {
  return toResource(value, { operation: of, type: TYPE, schema: proxyRouteSchema });
}

/** The route of an answer and its `etag`; an answer without `ETag` is malformed. */
function toVersioned(
  answer: { readonly data: unknown; readonly etag: string | null },
  of: string,
): IResult<IVersionedProxyRoute, IApiError> {
  if (answer.etag === null) return err(malformedAnswer(of));
  const route = toProxyRoute(answer.data, of);
  return route.isOk ? ok({ ...route.value, etag: answer.etag }) : route;
}

/** `GET /proxy-routes/{id}`: one route, with its `etag`. */
async function getProxyRoute(
  api: IPlatformApi,
  id: string,
  options: IRequestSettings | undefined,
): Promise<IResult<IVersionedProxyRoute, IApiError>> {
  const checkedId = requireId(id, "proxy route");
  if (!checkedId.isOk) return checkedId;
  const of = "GET /proxy-routes/{id}";
  const answer = await readDocument(
    () =>
      api.GET("/api/platform/v1/proxy-routes/{id}", {
        params: { path: { id: checkedId.value } },
        headers: jsonApiAccept,
        ...signalOption(options?.signal),
      }),
    of,
  );
  return answer.isOk ? toVersioned(answer.value, of) : answer;
}

/** `POST /proxy-routes`: registers a route. */
async function createProxyRoute(
  api: IPlatformApi,
  input: ICreateProxyRouteArgs,
  options: IRequestSettings | undefined,
): Promise<IResult<IVersionedProxyRoute, IApiError>> {
  const of = "POST /proxy-routes";
  const answer = await readDocument(
    () =>
      api.POST("/api/platform/v1/proxy-routes", {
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

/** `PATCH /proxy-routes/{id}` with `If-Match`: changes or switches a route. */
async function updateProxyRoute(
  api: IPlatformApi,
  request: IChangeRequest<IUpdateProxyRouteArgs>,
): Promise<IResult<IVersionedProxyRoute, IApiError>> {
  const { id, options } = request;
  const { etag, ...attributes } = request.input;
  const checkedId = requireId(id, "proxy route");
  if (!checkedId.isOk) return checkedId;
  const of = "PATCH /proxy-routes/{id}";
  const answer = await readDocument(
    () =>
      api.PATCH("/api/platform/v1/proxy-routes/{id}", {
        params: { path: { id: checkedId.value }, header: { "If-Match": etag } },
        body: { data: { type: TYPE, id, attributes } },
        headers: JSON_API_WRITE,
        ...signalOption(options?.signal),
      }),
    of,
  );
  return answer.isOk ? toVersioned(answer.value, of) : answer;
}

/** `DELETE /proxy-routes/{id}` with `If-Match`. */
async function deleteProxyRoute(
  api: IPlatformApi,
  request: IChangeRequest<{ readonly etag: string }>,
): Promise<IResult<void, IApiError>> {
  const checkedId = requireId(request.id, "proxy route");
  if (!checkedId.isOk) return checkedId;
  return sendWithoutContent(() =>
    api.DELETE("/api/platform/v1/proxy-routes/{id}", {
      params: { path: { id: checkedId.value }, header: { "If-Match": request.input.etag } },
      headers: jsonApiAccept,
      ...signalOption(request.options?.signal),
    }),
  );
}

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
import type { ICreateLocalModuleArgs } from "../interfaces/ICreateLocalModuleArgs.ts";
import type { ILocalModulesResource } from "../interfaces/ILocalModulesResource.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";
import type { IUpdateLocalModuleArgs } from "../interfaces/IUpdateLocalModuleArgs.ts";
import type { IVersionedLocalModule } from "../interfaces/IVersionedLocalModule.ts";
import { localModuleSchema } from "../schemas/localModuleSchema.ts";

/** The JSON:API type of a local module. */
const TYPE = "local-modules";

/** The headers of a JSON:API write. */
const JSON_API_WRITE = { ...jsonApiAccept, "content-type": "application/vnd.api+json" } as const;

/**
 * The local modules of the signed-in user (`/auth/local-modules`): list,
 * read, enter, change and delete. Reads and writes return the `etag` the next
 * change needs.
 *
 * @param api - The platform API the requests go through.
 * @returns The local modules resource.
 */
export function createLocalModulesResource(api: IPlatformApi): ILocalModulesResource {
  const operation = "GET /auth/local-modules";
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
        (value) => toResource(value, { operation, type: TYPE, schema: localModuleSchema }),
      );
    }),
    get: (id, options) => getLocalModule(api, id, options),
    create: (input, options) => createLocalModule(api, input, options),
    update: (id, input, options) => updateLocalModule(api, { id, input, options }),
    delete: (id, input, options) => deleteLocalModule(api, { id, input, options }),
  };
}

/** The local module of an answer and its `etag`; an answer without `ETag` is malformed. */
function toVersioned(
  answer: { readonly data: unknown; readonly etag: string | null },
  of: string,
): IResult<IVersionedLocalModule, IApiError> {
  if (answer.etag === null) return err(malformedAnswer(of));
  const resource = toResource(answer.data, { operation: of, type: TYPE, schema: localModuleSchema });
  return resource.isOk ? ok({ ...resource.value, etag: answer.etag }) : resource;
}

/** `GET /auth/local-modules/{id}`: one local module, with its `etag`. */
async function getLocalModule(
  api: IPlatformApi,
  id: string,
  options: IRequestSettings | undefined,
): Promise<IResult<IVersionedLocalModule, IApiError>> {
  const checkedId = requireId(id, "local module");
  if (!checkedId.isOk) return checkedId;
  const of = "GET /auth/local-modules/{id}";
  const answer = await readDocument(
    () =>
      api.GET("/api/platform/v1/auth/local-modules/{id}", {
        params: { path: { id: checkedId.value } },
        headers: jsonApiAccept,
        ...signalOption(options?.signal),
      }),
    of,
  );
  return answer.isOk ? toVersioned(answer.value, of) : answer;
}

/** `POST /auth/local-modules`: enters a local module. */
async function createLocalModule(
  api: IPlatformApi,
  input: ICreateLocalModuleArgs,
  options: IRequestSettings | undefined,
): Promise<IResult<IVersionedLocalModule, IApiError>> {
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
}

/** `PATCH /auth/local-modules/{id}` with `If-Match`: changes a local module. */
async function updateLocalModule(
  api: IPlatformApi,
  request: IChangeRequest<IUpdateLocalModuleArgs>,
): Promise<IResult<IVersionedLocalModule, IApiError>> {
  const { id, options } = request;
  const { etag, ...attributes } = request.input;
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
}

/** `DELETE /auth/local-modules/{id}` with `If-Match`. */
async function deleteLocalModule(
  api: IPlatformApi,
  request: IChangeRequest<{ readonly etag: string }>,
): Promise<IResult<void, IApiError>> {
  const checkedId = requireId(request.id, "local module");
  if (!checkedId.isOk) return checkedId;
  return sendWithoutContent(() =>
    api.DELETE("/api/platform/v1/auth/local-modules/{id}", {
      params: { path: { id: checkedId.value }, header: { "If-Match": request.input.etag } },
      headers: jsonApiAccept,
      ...signalOption(request.options?.signal),
    }),
  );
}

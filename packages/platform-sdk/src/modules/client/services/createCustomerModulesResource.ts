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
import type { ICreateCustomerModuleArgs } from "../interfaces/ICreateCustomerModuleArgs.ts";
import type { ICustomerModulesResource } from "../interfaces/ICustomerModulesResource.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";
import type { IUpdateCustomerModuleArgs } from "../interfaces/IUpdateCustomerModuleArgs.ts";
import type { IVersionedCustomerModule } from "../interfaces/IVersionedCustomerModule.ts";
import { customerModuleSchema } from "../schemas/customerModuleSchema.ts";

/** The JSON:API type of a customer module. */
const TYPE = "customer-modules";

/** The headers of a JSON:API write. */
const JSON_API_WRITE = { ...jsonApiAccept, "content-type": "application/vnd.api+json" } as const;

/**
 * The customer modules of the organisation (`/organization/customer-modules`):
 * read, register, change and delete. Reads and changes return the `etag` the
 * next change needs.
 *
 * @param api - The platform API the requests go through.
 * @returns The customer modules resource.
 */
export function createCustomerModulesResource(api: IPlatformApi): ICustomerModulesResource {
  const operation = "GET /organization/customer-modules";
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
        (value) => toResource(value, { operation, type: TYPE, schema: customerModuleSchema }),
      );
    }),
    get: (id, options) => getCustomerModule(api, id, options),
    create: (input, options) => createCustomerModule(api, input, options),
    update: (id, input, options) => updateCustomerModule(api, { id, input, options }),
    delete: (id, input, options) => deleteCustomerModule(api, { id, input, options }),
  };
}

/** The customer module of an answer and its `etag`; an answer without `ETag` is malformed. */
function toVersioned(
  answer: { readonly data: unknown; readonly etag: string | null },
  of: string,
): IResult<IVersionedCustomerModule, IApiError> {
  if (answer.etag === null) return err(malformedAnswer(of));
  const resource = toResource(answer.data, { operation: of, type: TYPE, schema: customerModuleSchema });
  return resource.isOk ? ok({ ...resource.value, etag: answer.etag }) : resource;
}

/** `GET /organization/customer-modules/{id}`: one customer module, with its `etag`. */
async function getCustomerModule(
  api: IPlatformApi,
  id: string,
  options: IRequestSettings | undefined,
): Promise<IResult<IVersionedCustomerModule, IApiError>> {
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
}

/** `POST /organization/customer-modules`: registers a customer module. */
async function createCustomerModule(
  api: IPlatformApi,
  input: ICreateCustomerModuleArgs,
  options: IRequestSettings | undefined,
): Promise<IResult<IVersionedCustomerModule, IApiError>> {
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
}

/** `PATCH /organization/customer-modules/{id}` with `If-Match`: changes a customer module. */
async function updateCustomerModule(
  api: IPlatformApi,
  request: IChangeRequest<IUpdateCustomerModuleArgs>,
): Promise<IResult<IVersionedCustomerModule, IApiError>> {
  const { id, options } = request;
  const { etag, ...attributes } = request.input;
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
}

/** `DELETE /organization/customer-modules/{id}` with `If-Match`. */
async function deleteCustomerModule(
  api: IPlatformApi,
  request: IChangeRequest<{ readonly etag: string }>,
): Promise<IResult<void, IApiError>> {
  const checkedId = requireId(request.id, "customer module");
  if (!checkedId.isOk) return checkedId;
  return sendWithoutContent(() =>
    api.DELETE("/api/platform/v1/organization/customer-modules/{id}", {
      params: { path: { id: checkedId.value }, header: { "If-Match": request.input.etag } },
      headers: jsonApiAccept,
      ...signalOption(request.options?.signal),
    }),
  );
}

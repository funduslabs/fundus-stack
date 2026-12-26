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
import { readDocument } from "./readDocument.ts";
import { requireId } from "./requireId.ts";
import { sendWithoutContent } from "./sendWithoutContent.ts";
import { toCustomerService } from "./toCustomerService.ts";
import type { IChangeRequest } from "../interfaces/IChangeRequest.ts";
import type { ICreateCustomerServiceArgs } from "../interfaces/ICreateCustomerServiceArgs.ts";
import type { ICustomerServicesResource } from "../interfaces/ICustomerServicesResource.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";
import type { IUpdateCustomerServiceArgs } from "../interfaces/IUpdateCustomerServiceArgs.ts";
import type { IVersionedCustomerService } from "../interfaces/IVersionedCustomerService.ts";

/** The JSON:API type of a customer service. */
const TYPE = "customer-services";

/** The headers of a JSON:API write. */
const JSON_API_WRITE = { ...jsonApiAccept, "content-type": "application/vnd.api+json" } as const;

/** The relationship `serviceAccount` of a write; absent when the input leaves it alone. */
function serviceAccountOf(
  serviceAccountId: string | null | undefined,
): IResult<
  { relationships?: { serviceAccount: { data: { type: "service-accounts"; id: string } | null } } },
  IApiError
> {
  if (serviceAccountId === undefined) return ok({});
  if (serviceAccountId === null) return ok({ relationships: { serviceAccount: { data: null } } });
  const id = requireId(serviceAccountId, "service account");
  if (!id.isOk) return id;
  return ok({ relationships: { serviceAccount: { data: { type: "service-accounts", id: id.value } } } });
}

/**
 * The customer services of the organisation (`/organization/customer-services`):
 * read, register, change and delete. Reads and changes return the `etag` the
 * next change needs.
 *
 * @param api - The platform API the requests go through.
 * @returns The customer services resource.
 */
export function createCustomerServicesResource(api: IPlatformApi): ICustomerServicesResource {
  const operation = "GET /organization/customer-services";
  return {
    ...listOperations(async (input, after, signal) => {
      const query = listQuery(input, after);
      if (!query.isOk) return query;
      return readResourcePage(
        () =>
          api.GET("/api/platform/v1/organization/customer-services", {
            params: { query: query.value },
            headers: jsonApiAccept,
            ...signalOption(signal),
          }),
        operation,
        (value) => toCustomerService(value, operation),
      );
    }),
    get: (id, options) => getCustomerService(api, id, options),
    create: (input, options) => createCustomerService(api, input, options),
    update: (id, input, options) => updateCustomerService(api, { id, input, options }),
    delete: (id, input, options) => deleteCustomerService(api, { id, input, options }),
  };
}

/** The customer service of an answer and its `etag`; an answer without `ETag` is malformed. */
function toVersioned(
  answer: { readonly data: unknown; readonly etag: string | null },
  of: string,
): IResult<IVersionedCustomerService, IApiError> {
  if (answer.etag === null) return err(malformedAnswer(of));
  const customerService = toCustomerService(answer.data, of);
  return customerService.isOk ? ok({ ...customerService.value, etag: answer.etag }) : customerService;
}

/** `GET /organization/customer-services/{id}`: one customer service, with its `etag`. */
async function getCustomerService(
  api: IPlatformApi,
  id: string,
  options: IRequestSettings | undefined,
): Promise<IResult<IVersionedCustomerService, IApiError>> {
  const checkedId = requireId(id, "customer service");
  if (!checkedId.isOk) return checkedId;
  const of = "GET /organization/customer-services/{id}";
  const answer = await readDocument(
    () =>
      api.GET("/api/platform/v1/organization/customer-services/{id}", {
        params: { path: { id: checkedId.value } },
        headers: jsonApiAccept,
        ...signalOption(options?.signal),
      }),
    of,
  );
  return answer.isOk ? toVersioned(answer.value, of) : answer;
}

/** `POST /organization/customer-services`: registers a customer service. */
async function createCustomerService(
  api: IPlatformApi,
  input: ICreateCustomerServiceArgs,
  options: IRequestSettings | undefined,
): Promise<IResult<IVersionedCustomerService, IApiError>> {
  const of = "POST /organization/customer-services";
  const serviceAccount = serviceAccountOf(input.serviceAccountId);
  if (!serviceAccount.isOk) return serviceAccount;
  const answer = await readDocument(
    () =>
      api.POST("/api/platform/v1/organization/customer-services", {
        body: {
          data: {
            type: TYPE,
            attributes: {
              slug: input.slug,
              ...(input.name === undefined ? {} : { name: input.name }),
              url: input.url,
              certificateAuthority: input.certificateAuthority,
              ...(input.status === undefined ? {} : { status: input.status }),
            },
            ...serviceAccount.value,
          },
        },
        headers: JSON_API_WRITE,
        ...signalOption(options?.signal),
      }),
    of,
  );
  return answer.isOk ? toVersioned(answer.value, of) : answer;
}

/** `PATCH /organization/customer-services/{id}` with `If-Match`: changes a customer service. */
async function updateCustomerService(
  api: IPlatformApi,
  request: IChangeRequest<IUpdateCustomerServiceArgs>,
): Promise<IResult<IVersionedCustomerService, IApiError>> {
  const { id, options } = request;
  const { etag, serviceAccountId, ...attributes } = request.input;
  const checkedId = requireId(id, "customer service");
  if (!checkedId.isOk) return checkedId;
  const of = "PATCH /organization/customer-services/{id}";
  const serviceAccount = serviceAccountOf(serviceAccountId);
  if (!serviceAccount.isOk) return serviceAccount;
  const answer = await readDocument(
    () =>
      api.PATCH("/api/platform/v1/organization/customer-services/{id}", {
        params: { path: { id: checkedId.value }, header: { "If-Match": etag } },
        body: { data: { type: TYPE, id, attributes, ...serviceAccount.value } },
        headers: JSON_API_WRITE,
        ...signalOption(options?.signal),
      }),
    of,
  );
  return answer.isOk ? toVersioned(answer.value, of) : answer;
}

/** `DELETE /organization/customer-services/{id}` with `If-Match`. */
async function deleteCustomerService(
  api: IPlatformApi,
  request: IChangeRequest<{ readonly etag: string }>,
): Promise<IResult<void, IApiError>> {
  const checkedId = requireId(request.id, "customer service");
  if (!checkedId.isOk) return checkedId;
  return sendWithoutContent(() =>
    api.DELETE("/api/platform/v1/organization/customer-services/{id}", {
      params: { path: { id: checkedId.value }, header: { "If-Match": request.input.etag } },
      headers: jsonApiAccept,
      ...signalOption(request.options?.signal),
    }),
  );
}

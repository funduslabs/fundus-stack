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
import type { ICreateIdentityProviderArgs } from "../interfaces/ICreateIdentityProviderArgs.ts";
import type { IIdentityProviderTest } from "../interfaces/IIdentityProviderTest.ts";
import type { IIdentityProvidersResource } from "../interfaces/IIdentityProvidersResource.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";
import type { IUpdateIdentityProviderArgs } from "../interfaces/IUpdateIdentityProviderArgs.ts";
import type { IVersionedIdentityProvider } from "../interfaces/IVersionedIdentityProvider.ts";
import { identityProviderSchema } from "../schemas/identityProviderSchema.ts";
import { identityProviderTestSchema } from "../schemas/identityProviderTestSchema.ts";

/** The JSON:API type of a provider. */
const TYPE = "identity-providers";

/** The scopes of a new provider unless it names its own, as the platform's default. */
const DEFAULT_SCOPES = ["openid", "email", "profile"] as const;

/** The headers of a JSON:API write. */
const JSON_API_WRITE = { ...jsonApiAccept, "content-type": "application/vnd.api+json" } as const;

/**
 * The OIDC identity providers of the organisation (`/identity-providers`): read, create, change, delete, test.
 * @param api - The platform API the requests go through.
 * @returns The resource; its reads and changes return the `etag` the next change needs.
 */
export function createIdentityProvidersResource(api: IPlatformApi): IIdentityProvidersResource {
  const operation = "GET /identity-providers";
  return {
    ...listOperations(async (input, after, signal) => {
      const query = listQuery(input, after);
      if (!query.isOk) return query;
      return readResourcePage(
        () =>
          api.GET("/api/platform/v1/identity-providers", {
            params: { query: query.value },
            headers: jsonApiAccept,
            ...signalOption(signal),
          }),
        operation,
        (value) => toResource(value, { operation, type: TYPE, schema: identityProviderSchema }),
      );
    }),
    get: (id, options) => getIdentityProvider(api, id, options),
    create: (input, options) => createIdentityProvider(api, input, options),
    update: (id, input, options) => updateIdentityProvider(api, { id, input, options }),
    delete: (id, input, options) => deleteIdentityProvider(api, { id, input, options }),
    test: (id, options) => testIdentityProvider(api, id, options),
  };
}

/** The provider of an answer and its `etag`; an answer without `ETag` is malformed. */
function toVersioned(
  answer: { readonly data: unknown; readonly etag: string | null },
  of: string,
): IResult<IVersionedIdentityProvider, IApiError> {
  if (answer.etag === null) return err(malformedAnswer(of));
  const read = toResource(answer.data, { operation: of, type: TYPE, schema: identityProviderSchema });
  return read.isOk ? ok({ ...read.value, etag: answer.etag }) : read;
}

/** `GET /identity-providers/{id}`: one provider, with its `etag`. */
async function getIdentityProvider(
  api: IPlatformApi,
  id: string,
  options: IRequestSettings | undefined,
): Promise<IResult<IVersionedIdentityProvider, IApiError>> {
  const checkedId = requireId(id, "identity provider");
  if (!checkedId.isOk) return checkedId;
  const of = "GET /identity-providers/{id}";
  const answer = await readDocument(
    () =>
      api.GET("/api/platform/v1/identity-providers/{id}", {
        params: { path: { id: checkedId.value } },
        headers: jsonApiAccept,
        ...signalOption(options?.signal),
      }),
    of,
  );
  return answer.isOk ? toVersioned(answer.value, of) : answer;
}

/** `POST /identity-providers`: the new provider, without its client secret. */
async function createIdentityProvider(
  api: IPlatformApi,
  input: ICreateIdentityProviderArgs,
  options: IRequestSettings | undefined,
): Promise<IResult<IVersionedIdentityProvider, IApiError>> {
  const of = "POST /identity-providers";
  const { scopes, emailDomains, ...attributes } = input;
  const answer = await readDocument(
    () =>
      api.POST("/api/platform/v1/identity-providers", {
        body: {
          data: {
            type: TYPE,
            attributes: {
              ...attributes,
              scopes: [...(scopes ?? DEFAULT_SCOPES)],
              emailDomains: [...(emailDomains ?? [])],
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

/** `PATCH /identity-providers/{id}` with `If-Match`: changes, disables or enables a provider. */
async function updateIdentityProvider(
  api: IPlatformApi,
  request: IChangeRequest<IUpdateIdentityProviderArgs>,
): Promise<IResult<IVersionedIdentityProvider, IApiError>> {
  const { id, options } = request;
  const { etag, scopes, emailDomains, ...attributes } = request.input;
  const checkedId = requireId(id, "identity provider");
  if (!checkedId.isOk) return checkedId;
  const of = "PATCH /identity-providers/{id}";
  const answer = await readDocument(
    () =>
      api.PATCH("/api/platform/v1/identity-providers/{id}", {
        params: { path: { id: checkedId.value }, header: { "If-Match": etag } },
        body: {
          data: {
            type: TYPE,
            id,
            attributes: {
              ...attributes,
              ...(scopes === undefined ? {} : { scopes: [...scopes] }),
              ...(emailDomains === undefined ? {} : { emailDomains: [...emailDomains] }),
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

/** `DELETE /identity-providers/{id}` with `If-Match`. */
async function deleteIdentityProvider(
  api: IPlatformApi,
  request: IChangeRequest<{ readonly etag: string }>,
): Promise<IResult<void, IApiError>> {
  const checkedId = requireId(request.id, "identity provider");
  if (!checkedId.isOk) return checkedId;
  return sendWithoutContent(() =>
    api.DELETE("/api/platform/v1/identity-providers/{id}", {
      params: { path: { id: checkedId.value }, header: { "If-Match": request.input.etag } },
      headers: jsonApiAccept,
      ...signalOption(request.options?.signal),
    }),
  );
}

/** `POST /identity-providers/{id}/test`: every check of the provider, passed or failed. */
async function testIdentityProvider(
  api: IPlatformApi,
  id: string,
  options: IRequestSettings | undefined,
): Promise<IResult<IIdentityProviderTest, IApiError>> {
  const checkedId = requireId(id, "identity provider");
  if (!checkedId.isOk) return checkedId;
  const of = "POST /identity-providers/{id}/test";
  const answer = await readDocument(
    () =>
      api.POST("/api/platform/v1/identity-providers/{id}/test", {
        params: { path: { id: checkedId.value } },
        headers: jsonApiAccept,
        ...signalOption(options?.signal),
      }),
    of,
  );
  if (!answer.isOk) return answer;
  return toResource(answer.value.data, {
    operation: of,
    type: "identity-provider-tests",
    schema: identityProviderTestSchema,
  });
}

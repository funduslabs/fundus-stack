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
import type { ICreateAddressCertificateAuthorityArgs } from "../interfaces/ICreateAddressCertificateAuthorityArgs.ts";
import type { IAddressCertificateAuthority } from "../interfaces/IAddressCertificateAuthority.ts";
import type { IAddressCertificateAuthoritiesResource } from "../interfaces/IAddressCertificateAuthoritiesResource.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";
import type { IUpdateAddressCertificateAuthorityArgs } from "../interfaces/IUpdateAddressCertificateAuthorityArgs.ts";
import type { IVersionedAddressCertificateAuthority } from "../interfaces/IVersionedAddressCertificateAuthority.ts";
import { addressCertificateAuthoritySchema } from "../schemas/addressCertificateAuthoritySchema.ts";

/** The JSON:API type of the certificate authority of an address. */
const TYPE = "address-certificate-authorities";

/** The headers of a JSON:API write. */
const JSON_API_WRITE = { ...jsonApiAccept, "content-type": "application/vnd.api+json" } as const;

/**
 * The certificate authorities of addresses, registered by the calling service
 * (`/address-certificate-authorities`): read, register, change and delete. Reads and changes return the `etag`
 * the next change needs.
 *
 * @param api - The platform API the requests go through.
 * @returns The certificate authorities of addresses resource.
 */
export function createAddressCertificateAuthoritiesResource(
  api: IPlatformApi,
): IAddressCertificateAuthoritiesResource {
  const operation = "GET /address-certificate-authorities";
  return {
    ...listOperations(async (input, after, signal) => {
      const query = listQuery(input, after);
      if (!query.isOk) return query;
      return readResourcePage(
        () =>
          api.GET("/api/platform/v1/address-certificate-authorities", {
            params: { query: query.value },
            headers: jsonApiAccept,
            ...signalOption(signal),
          }),
        operation,
        (value) => toAddressCertificateAuthority(value, operation),
      );
    }),
    get: (id, options) => getAddressCertificateAuthority(api, id, options),
    create: (input, options) => createAddressCertificateAuthority(api, input, options),
    update: (id, input, options) => updateAddressCertificateAuthority(api, { id, input, options }),
    delete: (id, input, options) => deleteAddressCertificateAuthority(api, { id, input, options }),
  };
}

/** A `address-certificate-authorities` resource object as an entry. */
function toAddressCertificateAuthority(
  value: unknown,
  of: string,
): IResult<IAddressCertificateAuthority, IApiError> {
  return toResource(value, { operation: of, type: TYPE, schema: addressCertificateAuthoritySchema });
}

/** The entry of an answer and its `etag`; an answer without `ETag` is malformed. */
function toVersioned(
  answer: { readonly data: unknown; readonly etag: string | null },
  of: string,
): IResult<IVersionedAddressCertificateAuthority, IApiError> {
  if (answer.etag === null) return err(malformedAnswer(of));
  const entry = toAddressCertificateAuthority(answer.data, of);
  return entry.isOk ? ok({ ...entry.value, etag: answer.etag }) : entry;
}

/** `GET /address-certificate-authorities/{id}`: one entry, with its `etag`. */
async function getAddressCertificateAuthority(
  api: IPlatformApi,
  id: string,
  options: IRequestSettings | undefined,
): Promise<IResult<IVersionedAddressCertificateAuthority, IApiError>> {
  const checkedId = requireId(id, "certificate authority of an address");
  if (!checkedId.isOk) return checkedId;
  const of = "GET /address-certificate-authorities/{id}";
  const answer = await readDocument(
    () =>
      api.GET("/api/platform/v1/address-certificate-authorities/{id}", {
        params: { path: { id: checkedId.value } },
        headers: jsonApiAccept,
        ...signalOption(options?.signal),
      }),
    of,
  );
  return answer.isOk ? toVersioned(answer.value, of) : answer;
}

/** `POST /address-certificate-authorities`: registers an entry. */
async function createAddressCertificateAuthority(
  api: IPlatformApi,
  input: ICreateAddressCertificateAuthorityArgs,
  options: IRequestSettings | undefined,
): Promise<IResult<IVersionedAddressCertificateAuthority, IApiError>> {
  const of = "POST /address-certificate-authorities";
  const answer = await readDocument(
    () =>
      api.POST("/api/platform/v1/address-certificate-authorities", {
        body: {
          data: {
            type: TYPE,
            attributes: {
              origin: input.origin,
              certificateAuthority: input.certificateAuthority,
              ...(input.isBlocked === undefined ? {} : { isBlocked: input.isBlocked }),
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

/** `PATCH /address-certificate-authorities/{id}` with `If-Match`: changes an entry. */
async function updateAddressCertificateAuthority(
  api: IPlatformApi,
  request: IChangeRequest<IUpdateAddressCertificateAuthorityArgs>,
): Promise<IResult<IVersionedAddressCertificateAuthority, IApiError>> {
  const { id, options } = request;
  const { etag, ...attributes } = request.input;
  const checkedId = requireId(id, "certificate authority of an address");
  if (!checkedId.isOk) return checkedId;
  const of = "PATCH /address-certificate-authorities/{id}";
  const answer = await readDocument(
    () =>
      api.PATCH("/api/platform/v1/address-certificate-authorities/{id}", {
        params: { path: { id: checkedId.value }, header: { "If-Match": etag } },
        body: { data: { type: TYPE, id, attributes } },
        headers: JSON_API_WRITE,
        ...signalOption(options?.signal),
      }),
    of,
  );
  return answer.isOk ? toVersioned(answer.value, of) : answer;
}

/** `DELETE /address-certificate-authorities/{id}` with `If-Match`. */
async function deleteAddressCertificateAuthority(
  api: IPlatformApi,
  request: IChangeRequest<{ readonly etag: string }>,
): Promise<IResult<void, IApiError>> {
  const checkedId = requireId(request.id, "certificate authority of an address");
  if (!checkedId.isOk) return checkedId;
  return sendWithoutContent(() =>
    api.DELETE("/api/platform/v1/address-certificate-authorities/{id}", {
      params: { path: { id: checkedId.value }, header: { "If-Match": request.input.etag } },
      headers: jsonApiAccept,
      ...signalOption(request.options?.signal),
    }),
  );
}

import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { jsonApiAccept } from "../../api/constants/jsonApiAccept.ts";
import { JSON_API_CONTENT } from "../constants/JSON_API_CONTENT.ts";
import { answerOf } from "./answerOf.ts";
import { listQuery } from "../../api/services/listQuery.ts";
import { malformedAnswer } from "../errors/malformedAnswer.ts";
import { readPages } from "./readPages.ts";
import { readResourcePage } from "./readResourcePage.ts";
import { requireId } from "./requireId.ts";
import { sendWithoutContent } from "./sendWithoutContent.ts";
import { signalOption } from "../../api/services/signalOption.ts";
import { toPlatformError } from "../errors/toPlatformError.ts";
import { toResource } from "./toResource.ts";
import type { ICreatedServiceAccountCredential } from "../interfaces/ICreatedServiceAccountCredential.ts";
import type { INewServiceAccountCredential } from "../interfaces/INewServiceAccountCredential.ts";
import type { IServiceAccountCredential } from "../interfaces/IServiceAccountCredential.ts";
import type { IServiceAccountCredentialReference } from "../interfaces/IServiceAccountCredentialReference.ts";
import type { IPageCursor } from "../../api/interfaces/IPageCursor.ts";
import type { IPageSize } from "../interfaces/IPageSize.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";
import type { IPlatformPage } from "../interfaces/IPlatformPage.ts";
import type { IRelationshipPageRequest } from "../interfaces/IRelationshipPageRequest.ts";
import type { IRequestSettings } from "../../api/interfaces/IRequestSettings.ts";
import type { IServiceAccountCredentialsResource } from "../interfaces/IServiceAccountCredentialsResource.ts";
import { serviceAccountCredentialSchema } from "../schemas/serviceAccountCredentialSchema.ts";

/** The operation of `create`. */
const CREATE_OPERATION = "POST /organization/service-accounts/{serviceAccountId}/service-account-credentials";

/**
 * The client secrets and public keys of service accounts (`/organization/service-accounts/{serviceAccountId}/service-account-credentials`).
 *
 * @param api - The platform API the requests go through.
 * @returns The service account credentials resource.
 */
export function createServiceAccountCredentialsResource(
  api: IPlatformApi,
): IServiceAccountCredentialsResource {
  return {
    list: (serviceAccountId, input) =>
      readPages((after) => credentialsPage(api, { id: serviceAccountId, input, after })),
    page: (serviceAccountId, input?: IPageSize & IPageCursor & IRequestSettings) =>
      credentialsPage(api, { id: serviceAccountId, input, after: input?.after }),
    create: (input) => createCredential(api, input),
    revoke: (input) => revokeCredential(api, input),
  };
}

/** One page of the credentials of a service account. */
async function credentialsPage(
  api: IPlatformApi,
  request: IRelationshipPageRequest,
): Promise<IResult<IPlatformPage<IServiceAccountCredential>, IApiError>> {
  const listOperation = "GET /organization/service-accounts/{serviceAccountId}/service-account-credentials";
  const checkedServiceAccountId = requireId(request.id, "service account");
  if (!checkedServiceAccountId.isOk) return checkedServiceAccountId;
  const query = listQuery(request.input, request.after);
  if (!query.isOk) return query;
  return readResourcePage(
    () =>
      api.GET(
        "/api/platform/v1/organization/service-accounts/{serviceAccountId}/service-account-credentials",
        {
          params: {
            path: { serviceAccountId: checkedServiceAccountId.value },
            query: query.value,
          },
          headers: jsonApiAccept,
          ...signalOption(request.input?.signal),
        },
      ),
    listOperation,
    (value) =>
      toResource(value, {
        operation: listOperation,
        type: "service-account-credentials",
        schema: serviceAccountCredentialSchema,
      }),
  );
}

/** `POST …/service-account-credentials`: a new client secret or public key of a service account. */
async function createCredential(
  api: IPlatformApi,
  input: INewServiceAccountCredential,
): Promise<IResult<ICreatedServiceAccountCredential, IApiError>> {
  const kind = input.kind ?? "secret";
  const checkedServiceAccountId = requireId(input.serviceAccountId, "service account");
  if (!checkedServiceAccountId.isOk) return checkedServiceAccountId;
  const answered = await answerOf(
    api.POST(
      "/api/platform/v1/organization/service-accounts/{serviceAccountId}/service-account-credentials",
      {
        params: { path: { serviceAccountId: checkedServiceAccountId.value } },
        headers: JSON_API_CONTENT,
        body: {
          data: {
            type: "service-account-credentials",
            attributes: {
              kind,
              name: input.name,
              ...(input.publicKey === undefined ? {} : { publicKey: input.publicKey }),
            },
          },
        },
      },
    ),
  );
  if (!answered.isOk) return answered;
  const { data, error, response } = answered.value;
  if (!response.ok) return err(toPlatformError(response, error));
  return toCreatedCredential(data?.data, { kind, secret: data?.meta?.credential });
}

/** The created credential and, for a client secret, the secret, which a `secret` answer must carry. */
function toCreatedCredential(
  value: unknown,
  created: { readonly kind: "secret" | "key"; readonly secret: unknown },
): IResult<ICreatedServiceAccountCredential, IApiError> {
  const { kind, secret } = created;
  if (kind === "secret" && (typeof secret !== "string" || secret === "")) {
    return err(malformedAnswer(CREATE_OPERATION));
  }
  const credential = toResource(value, {
    operation: CREATE_OPERATION,
    type: "service-account-credentials",
    schema: serviceAccountCredentialSchema,
  });
  if (!credential.isOk) return credential;
  return ok({
    credential: credential.value,
    ...(typeof secret === "string" && secret !== "" ? { secret } : {}),
  });
}

/** `DELETE …/service-account-credentials/{id}`: revokes a credential. */
async function revokeCredential(
  api: IPlatformApi,
  input: IServiceAccountCredentialReference,
): Promise<IResult<void, IApiError>> {
  const checkedServiceAccountId = requireId(input.serviceAccountId, "service account");
  if (!checkedServiceAccountId.isOk) return checkedServiceAccountId;
  const checkedCredentialId = requireId(input.credentialId, "credential");
  if (!checkedCredentialId.isOk) return checkedCredentialId;
  return sendWithoutContent(() =>
    api.DELETE(
      "/api/platform/v1/organization/service-accounts/{serviceAccountId}/service-account-credentials/{id}",
      {
        params: {
          path: {
            serviceAccountId: checkedServiceAccountId.value,
            id: checkedCredentialId.value,
          },
        },
        headers: jsonApiAccept,
      },
    ),
  );
}

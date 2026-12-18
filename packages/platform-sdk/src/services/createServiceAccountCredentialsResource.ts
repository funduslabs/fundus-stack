import { err, type IResult, ok } from "@fundusstack/core";
import { type IApiError, jsonApiAccept } from "@fundusstack/api-client";
import { JSON_API_CONTENT } from "../constants/JSON_API_CONTENT.ts";
import { answerOf } from "./answerOf.ts";
import { listQuery } from "@fundusstack/api-client";
import { malformedAnswer } from "../errors/malformedAnswer.ts";
import { readPages } from "./readPages.ts";
import { readResourcePage } from "./readResourcePage.ts";
import { requireId } from "./requireId.ts";
import { sendWithoutContent } from "./sendWithoutContent.ts";
import { signalOption } from "@fundusstack/api-client";
import { toPlatformError } from "../errors/toPlatformError.ts";
import { toResource } from "./toResource.ts";
import type { IServiceAccountCredential } from "../interfaces/IServiceAccountCredential.ts";
import type { IPageCursor } from "@fundusstack/api-client";
import type { IPageSize } from "../interfaces/IPageSize.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";
import type { IPlatformPage } from "../interfaces/IPlatformPage.ts";
import type { IRequestSettings } from "@fundusstack/api-client";
import type { IServiceAccountCredentialsResource } from "../interfaces/IServiceAccountCredentialsResource.ts";

/** The client secrets and public keys of service accounts (`/organization/service-accounts/{serviceAccountId}/service-account-credentials`). */
export function createServiceAccountCredentialsResource(
  api: IPlatformApi,
): IServiceAccountCredentialsResource {
  const listOperation = "GET /organization/service-accounts/{serviceAccountId}/service-account-credentials";
  const createOperation =
    "POST /organization/service-accounts/{serviceAccountId}/service-account-credentials";
  /** One page of the credentials of a service account. */
  const page = async (
    serviceAccountId: string,
    input: (IPageSize & IRequestSettings) | undefined,
    after: string | undefined,
  ): Promise<IResult<IPlatformPage<IServiceAccountCredential>, IApiError>> => {
    const checkedServiceAccountId = requireId(serviceAccountId, "service account");
    if (!checkedServiceAccountId.isOk) return checkedServiceAccountId;
    const query = listQuery(input, after);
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
            ...signalOption(input?.signal),
          },
        ),
      listOperation,
      (value) =>
        toResource<IServiceAccountCredential>(value, {
          operation: listOperation,
          type: "service-account-credentials",
        }),
    );
  };
  return {
    list: (serviceAccountId, input) => readPages((after) => page(serviceAccountId, input, after)),
    page: (serviceAccountId, input?: IPageSize & IPageCursor & IRequestSettings) =>
      page(serviceAccountId, input, input?.after),
    create: async (input) => {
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
      const secret: unknown = data?.meta?.secret;
      if (kind === "secret" && (typeof secret !== "string" || secret === ""))
        return err(malformedAnswer(createOperation));
      const credential = toResource<IServiceAccountCredential>(data?.data, {
        operation: createOperation,
        type: "service-account-credentials",
      });
      if (!credential.isOk) return credential;
      return ok({
        credential: credential.value,
        ...(typeof secret === "string" && secret !== "" ? { secret } : {}),
      });
    },
    revoke: async ({ serviceAccountId, credentialId }) => {
      const checkedServiceAccountId = requireId(serviceAccountId, "service account");
      if (!checkedServiceAccountId.isOk) return checkedServiceAccountId;
      const checkedCredentialId = requireId(credentialId, "credential");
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
    },
  };
}

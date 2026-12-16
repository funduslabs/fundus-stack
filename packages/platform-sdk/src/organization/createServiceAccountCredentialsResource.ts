import { err, type IResult, ok } from "@fundusstack/core";
import { type ApiError, jsonApiAccept } from "@fundusstack/api-client";
import { jsonApiContent } from "../http/jsonApiContent.ts";
import { answerOf } from "../http/platformJsonApi.ts";
import { listQuery } from "@fundusstack/api-client";
import { malformedAnswer } from "../http/platformJsonApi.ts";
import { readPages } from "../http/platformJsonApi.ts";
import { readResourcePage } from "../http/platformJsonApi.ts";
import { requireId } from "../http/requireId.ts";
import { sendWithoutContent } from "../http/sendWithoutContent.ts";
import { signalOption } from "@fundusstack/api-client";
import { toPlatformError } from "../http/platformJsonApi.ts";
import { toResource } from "../http/platformJsonApi.ts";
import type { ServiceAccountCredential } from "../interfaces/ServiceAccountCredential.ts";
import type { PageCursor } from "@fundusstack/api-client";
import type { PageSizeInput } from "../interfaces/PageSizeInput.ts";
import type { PlatformApi } from "../interfaces/PlatformApi.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import type { RequestOptions } from "@fundusstack/api-client";
import type { ServiceAccountCredentialsResource } from "../interfaces/ServiceAccountCredentialsResource.ts";

/** The client secrets and public keys of service accounts (`/organization/service-accounts/{id}/credentials`). */
export function createServiceAccountCredentialsResource(api: PlatformApi): ServiceAccountCredentialsResource {
  const listOperation = "GET /organization/service-accounts/{id}/credentials";
  const createOperation = "POST /organization/service-accounts/{id}/credentials";
  /** One page of the credentials of a service account. */
  const page = async (
    serviceAccountId: string,
    input: (PageSizeInput & RequestOptions) | undefined,
    after: string | undefined,
  ): Promise<IResult<PlatformPage<ServiceAccountCredential>, ApiError>> => {
    const checkedServiceAccountId = requireId(serviceAccountId, "service account");
    if (!checkedServiceAccountId.isOk) return checkedServiceAccountId;
    const query = listQuery(input, after);
    if (!query.isOk) return query;
    return readResourcePage(
      () =>
        api.GET("/api/platform/v1/organization/service-accounts/{id}/credentials", {
          params: {
            path: { id: checkedServiceAccountId.value },
            query: query.value,
          },
          headers: jsonApiAccept,
          ...signalOption(input?.signal),
        }),
      listOperation,
      (value) =>
        toResource<ServiceAccountCredential>(value, {
          operation: listOperation,
          type: "service-account-credentials",
        }),
    );
  };
  return {
    list: (serviceAccountId, input) => readPages((after) => page(serviceAccountId, input, after)),
    page: (serviceAccountId, input?: PageSizeInput & PageCursor & RequestOptions) =>
      page(serviceAccountId, input, input?.after),
    create: async (input) => {
      const kind = input.kind ?? "secret";
      const checkedServiceAccountId = requireId(input.serviceAccountId, "service account");
      if (!checkedServiceAccountId.isOk) return checkedServiceAccountId;
      const answered = await answerOf(
        api.POST("/api/platform/v1/organization/service-accounts/{id}/credentials", {
          params: { path: { id: checkedServiceAccountId.value } },
          headers: jsonApiContent,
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
        }),
      );
      if (!answered.isOk) return answered;
      const { data, error, response } = answered.value;
      if (!response.ok) return err(toPlatformError(response, error));
      const secret: unknown = data?.meta?.secret;
      if (kind === "secret" && (typeof secret !== "string" || secret === ""))
        return err(malformedAnswer(createOperation));
      const credential = toResource<ServiceAccountCredential>(data?.data, {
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
        api.DELETE("/api/platform/v1/organization/service-accounts/{id}/credentials/{credentialId}", {
          params: {
            path: {
              id: checkedServiceAccountId.value,
              credentialId: checkedCredentialId.value,
            },
          },
          headers: jsonApiAccept,
        }),
      );
    },
  };
}

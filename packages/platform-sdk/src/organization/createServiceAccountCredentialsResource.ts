import { jsonApiAccept } from "@fundusstack/api-client";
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
  const page = (
    serviceAccountId: string,
    input: (PageSizeInput & RequestOptions) | undefined,
    after: string | undefined,
  ): Promise<PlatformPage<ServiceAccountCredential>> =>
    readResourcePage(
      () =>
        api.GET("/api/platform/v1/organization/service-accounts/{id}/credentials", {
          params: {
            path: { id: requireId(serviceAccountId, "service account") },
            query: listQuery(input, after),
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
  return {
    list: (serviceAccountId, input) => readPages((after) => page(serviceAccountId, input, after)),
    page: (serviceAccountId, input?: PageSizeInput & PageCursor & RequestOptions) =>
      page(serviceAccountId, input, input?.after),
    create: async (input) => {
      const kind = input.kind ?? "secret";
      const { data, error, response } = await answerOf(
        api.POST("/api/platform/v1/organization/service-accounts/{id}/credentials", {
          params: { path: { id: requireId(input.serviceAccountId, "service account") } },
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
      if (!response.ok) throw toPlatformError(response, error);
      const secret: unknown = data?.meta?.secret;
      if (kind === "secret" && (typeof secret !== "string" || secret === ""))
        throw malformedAnswer(createOperation);
      return {
        credential: toResource<ServiceAccountCredential>(data?.data, {
          operation: createOperation,
          type: "service-account-credentials",
        }),
        ...(typeof secret === "string" && secret !== "" ? { secret } : {}),
      };
    },
    revoke: ({ serviceAccountId, credentialId }) =>
      sendWithoutContent(() =>
        api.DELETE("/api/platform/v1/organization/service-accounts/{id}/credentials/{credentialId}", {
          params: {
            path: {
              id: requireId(serviceAccountId, "service account"),
              credentialId: requireId(credentialId, "credential"),
            },
          },
          headers: jsonApiAccept,
        }),
      ),
  };
}

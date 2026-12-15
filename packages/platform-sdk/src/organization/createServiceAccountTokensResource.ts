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
import type { ApiToken } from "../interfaces/ApiToken.ts";
import type { PageCursor } from "@fundusstack/api-client";
import type { PageSizeInput } from "../interfaces/PageSizeInput.ts";
import type { PlatformApi } from "../interfaces/PlatformApi.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import type { RequestOptions } from "@fundusstack/api-client";
import type { ServiceAccountTokensResource } from "../interfaces/ServiceAccountTokensResource.ts";

/** The API tokens of service accounts (`/organization/service-accounts/{id}/tokens`). */
export function createServiceAccountTokensResource(api: PlatformApi): ServiceAccountTokensResource {
  const listOperation = "GET /organization/service-accounts/{id}/tokens";
  const createOperation = "POST /organization/service-accounts/{id}/tokens";
  /** One page of the tokens of a service account. */
  const page = (
    serviceAccountId: string,
    input: (PageSizeInput & RequestOptions) | undefined,
    after: string | undefined,
  ): Promise<PlatformPage<ApiToken>> =>
    readResourcePage(
      () =>
        api.GET("/api/platform/v1/organization/service-accounts/{id}/tokens", {
          params: {
            path: { id: requireId(serviceAccountId, "service account") },
            query: listQuery(input, after),
          },
          headers: jsonApiAccept,
          ...signalOption(input?.signal),
        }),
      listOperation,
      (value) => toResource<ApiToken>(value, { operation: listOperation, type: "api-tokens" }),
    );
  return {
    list: (serviceAccountId, input) => readPages((after) => page(serviceAccountId, input, after)),
    page: (serviceAccountId, input?: PageSizeInput & PageCursor & RequestOptions) =>
      page(serviceAccountId, input, input?.after),
    create: async (input) => {
      const { data, error, response } = await answerOf(
        api.POST("/api/platform/v1/organization/service-accounts/{id}/tokens", {
          params: { path: { id: requireId(input.serviceAccountId, "service account") } },
          headers: jsonApiContent,
          body: {
            data: {
              type: "api-tokens",
              attributes: {
                name: input.name,
                ...(input.expiresAt === undefined ? {} : { expiresAt: input.expiresAt }),
              },
            },
          },
        }),
      );
      if (!response.ok) throw toPlatformError(response, error);
      const secret: unknown = data?.meta?.secret;
      if (typeof secret !== "string" || secret === "") throw malformedAnswer(createOperation);
      return {
        token: toResource<ApiToken>(data?.data, { operation: createOperation, type: "api-tokens" }),
        secret,
      };
    },
    revoke: ({ serviceAccountId, tokenId }) =>
      sendWithoutContent(() =>
        api.DELETE("/api/platform/v1/organization/service-accounts/{id}/tokens/{tokenId}", {
          params: {
            path: {
              id: requireId(serviceAccountId, "service account"),
              tokenId: requireId(tokenId, "token"),
            },
          },
          headers: jsonApiAccept,
        }),
      ),
  };
}

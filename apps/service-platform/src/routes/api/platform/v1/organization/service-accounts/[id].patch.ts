import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedHeaders } from "../../../../../../services/readValidatedHeaders.ts";
import { readValidatedPath } from "../../../../../../services/readValidatedPath.ts";
import { readValidatedQuery } from "../../../../../../services/readValidatedQuery.ts";
import { readValidatedRequestBody } from "../../../../../../services/readValidatedRequestBody.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { serviceAccountsDocumentSchema } from "../../../../../../modules/directory/schemas/serviceAccountsDocumentSchema.ts";
import { serviceAccountsUpdateDocumentSchema } from "../../../../../../modules/directory/schemas/serviceAccountsUpdateDocumentSchema.ts";
import { updateServiceAccountHandler } from "../../../../../../modules/directory/services/updateServiceAccountHandler.ts";
import { updateServiceAccountHeadersSchema } from "../../../../../../modules/directory/schemas/updateServiceAccountHeadersSchema.ts";
import { updateServiceAccountPathSchema } from "../../../../../../modules/directory/schemas/updateServiceAccountPathSchema.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";
import { orThrowHttpError } from "../../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "updateServiceAccount",
    tags: ["service-accounts"],
    summary: "Update, suspend or reactivate a service account",
    description:
      "`status: suspended` refuses its access tokens at once and revokes its client secrets and public keys (`platform.service_account.suspended`, then `platform.service_account_credential.revoked`); `active` lets the account sign in again (`platform.service_account.reactivated`), but with new credentials only. A name another account has is 409 `name_taken`; `expiresAt` must be in the future (422).",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IfMatch" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": {
          schema: { $ref: "#/components/schemas/ServiceAccountsUpdateDocument" },
        },
      },
    },
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ServiceAccountsDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "428": { $ref: "#/components/responses/PreconditionRequired" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_service_accounts",
    "x-fundus-events": [
      "platform.service_account.updated",
      "platform.service_account.suspended",
      "platform.service_account.reactivated",
    ],
  },
});

/** `PATCH /organization/service-accounts/{id}`: Update, suspend or reactivate a service account. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "updateServiceAccount",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: serviceAccountsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, updateServiceAccountPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, updateServiceAccountHeadersSchema);
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: serviceAccountsUpdateDocumentSchema,
    });
    return updateServiceAccountHandler(orThrowHttpError(readRequestContext(event)), { path, headers, body });
  },
});

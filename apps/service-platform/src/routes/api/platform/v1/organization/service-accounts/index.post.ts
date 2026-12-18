import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedHeaders } from "../../../../../../services/readValidatedHeaders.ts";
import { readValidatedQuery } from "../../../../../../services/readValidatedQuery.ts";
import { readValidatedRequestBody } from "../../../../../../services/readValidatedRequestBody.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../../services/idempotency.ts";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { createServiceAccountHandler } from "../../../../../../modules/directory/services/createServiceAccountHandler.ts";
import { createServiceAccountHeadersSchema } from "../../../../../../modules/directory/schemas/createServiceAccountHeadersSchema.ts";
import { serviceAccountsCreateDocumentSchema } from "../../../../../../modules/directory/schemas/serviceAccountsCreateDocumentSchema.ts";
import { serviceAccountsDocumentSchema } from "../../../../../../modules/directory/schemas/serviceAccountsDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";
import { orThrowHttpError } from "../../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createServiceAccount",
    tags: ["service-accounts"],
    summary: "Create a service account",
    description:
      "`relationships.owner` must be an active user of the organization and `expiresAt` in the future (422 with `source.pointer`). Names are unique in the organization (409 `name_taken`). Needs `platform.manage_service_accounts` (403). A new service account holds no permission until it is given roles or permissions; the `member` role is for users only.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/IdempotencyKey" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": {
          schema: { $ref: "#/components/schemas/ServiceAccountsCreateDocument" },
        },
      },
    },
    responses: {
      "201": {
        description: "Created",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ServiceAccountsDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "409": { $ref: "#/components/responses/Conflict" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_service_accounts",
    "x-fundus-events": ["platform.service_account.created"],
  },
});

/** `POST /organization/service-accounts`: Create a service account. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "createServiceAccount",
      security: [["productJwt"]],
    }),
    idempotency(),
    operationResponses({
      "201": { contentType: jsonApiMediaType, schema: serviceAccountsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, createServiceAccountHeadersSchema);
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: serviceAccountsCreateDocumentSchema,
    });
    return createServiceAccountHandler(orThrowHttpError(readRequestContext(event)), { headers, body });
  },
});

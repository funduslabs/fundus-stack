import {
  JSON_API_MEDIA_TYPE,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { getServiceAccountHandler } from "../../../../../../modules/directory/services/getServiceAccountHandler.ts";
import { getServiceAccountPathSchema } from "../../../../../../modules/directory/schemas/getServiceAccountPathSchema.ts";
import { getServiceAccountQuerySchema } from "../../../../../../modules/directory/schemas/getServiceAccountQuerySchema.ts";
import { serviceAccountsDocumentSchema } from "../../../../../../modules/directory/schemas/serviceAccountsDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getServiceAccount",
    tags: ["service-accounts"],
    summary: "Get a service account",
    description:
      "`status` is `suspended` once `expiresAt` has passed. `roles`, `permissions` and `effectivePermissions` are included for the account itself and with `platform.view_access`. Another account needs `platform.view_directory` (403).",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      {
        name: "include",
        in: "query",
        schema: { type: "string" },
        description: "Relationships: `owner`, `teams`, `roles`, `permissions`, `effectivePermissions`.",
      },
      { name: "fields[service-accounts]", in: "query", schema: { type: "string" } },
    ],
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
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "service_account#view",
  },
});

/** `GET /organization/service-accounts/{id}`: Get a service account. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getServiceAccount",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: serviceAccountsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, getServiceAccountPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: getServiceAccountQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await getServiceAccountHandler(context.value, { path: path.value, query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

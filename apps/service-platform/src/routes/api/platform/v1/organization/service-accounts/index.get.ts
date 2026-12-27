import { JSON_API_MEDIA_TYPE, readValidatedQuery, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { listServiceAccountsHandler } from "../../../../../../modules/directory/services/listServiceAccountsHandler.ts";
import { listServiceAccountsQuerySchema } from "../../../../../../modules/directory/schemas/listServiceAccountsQuerySchema.ts";
import { serviceAccountsListDocumentSchema } from "../../../../../../modules/directory/schemas/serviceAccountsListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listServiceAccounts",
    tags: ["service-accounts"],
    summary: "List service accounts",
    description:
      "The service accounts the caller may see: with `platform.view_directory`, or a service account itself. `filter[status]` matches the shown status (`suspended` includes expired accounts).",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      { $ref: "#/components/parameters/PageTotal" },
      {
        name: "filter[status]",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated values match any.",
      },
      {
        name: "filter[owner]",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated values match any.",
      },
      { name: "filter[search]", in: "query", schema: { type: "string", minLength: 2 } },
      {
        name: "sort",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated, `-` for descending. Fields: `name`, `createdAt`.",
      },
      { name: "include", in: "query", schema: { type: "string" }, description: "Relationships: `owner`." },
      { name: "fields[service-accounts]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": {
            schema: { $ref: "#/components/schemas/ServiceAccountsListDocument" },
          },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.view_directory",
  },
});

/** `GET /organization/service-accounts`: List service accounts. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listServiceAccounts",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: serviceAccountsListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: listServiceAccountsQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await listServiceAccountsHandler(context.value, { query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

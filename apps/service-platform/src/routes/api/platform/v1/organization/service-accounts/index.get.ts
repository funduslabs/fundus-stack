import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedQuery } from "../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import {
  listServiceAccountsHandler,
  listServiceAccountsQuerySchema,
  serviceAccountsListDocumentSchema,
} from "../../../../../../modules/directory/index.ts";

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
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-permission": "platform.view_directory",
  },
});

/** `GET /organization/service-accounts`: List service accounts. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listServiceAccounts",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: serviceAccountsListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const query = await readValidatedQuery(event, { schema: listServiceAccountsQuerySchema });
    return listServiceAccountsHandler(readRequestContext(event), { query });
  },
});

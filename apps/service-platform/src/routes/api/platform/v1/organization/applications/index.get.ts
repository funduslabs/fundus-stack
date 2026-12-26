import { JSON_API_MEDIA_TYPE, readValidatedQuery, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { applicationsListDocumentSchema } from "../../../../../../modules/identity/schemas/applicationsListDocumentSchema.ts";
import { listApplicationsHandler } from "../../../../../../modules/identity/services/listApplicationsHandler.ts";
import { listApplicationsQuerySchema } from "../../../../../../modules/identity/schemas/listApplicationsQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listApplications",
    tags: ["applications"],
    summary: "List the applications registered in the organization",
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
      { name: "filter[search]", in: "query", schema: { type: "string", minLength: 2 } },
      {
        name: "sort",
        in: "query",
        schema: { type: "string" },
        description:
          "Comma-separated, `-` for descending. Fields: `clientName`, `registeredAt`, `lastUsedAt`.",
      },
      { name: "fields[applications]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ApplicationsListDocument" } },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_applications",
  },
});

/** `GET /organization/applications`: List the applications registered in the organization. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listApplications",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: applicationsListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: listApplicationsQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await listApplicationsHandler(context.value, { query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

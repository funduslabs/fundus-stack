import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath } from "../../../../../../services/readValidatedPath.ts";
import { readValidatedQuery } from "../../../../../../services/readValidatedQuery.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { applicationsDocumentSchema } from "../../../../../../modules/identity/schemas/applicationsDocumentSchema.ts";
import { getApplicationHandler } from "../../../../../../modules/identity/services/getApplicationHandler.ts";
import { getApplicationPathSchema } from "../../../../../../modules/identity/schemas/getApplicationPathSchema.ts";
import { getApplicationQuerySchema } from "../../../../../../modules/identity/schemas/getApplicationQuerySchema.ts";
import { orThrowHttpError } from "../../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getApplication",
    tags: ["applications"],
    summary: "Get an application",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { name: "fields[applications]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ApplicationsDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_applications",
  },
});

/** `GET /organization/applications/{id}`: Get an application. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getApplication",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: applicationsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, getApplicationPathSchema);
    const query = await readValidatedQuery(event, { schema: getApplicationQuerySchema });
    return getApplicationHandler(orThrowHttpError(readRequestContext(event)), { path, query });
  },
});

import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath, readValidatedQuery } from "../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../http/middlewares/operationMiddleware.ts";
import { operationResponses } from "../../../../../../http/middlewares/operationResponses.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import { applicationsDocumentSchema } from "../../../../../../modules/identity/schemas/applicationsDocumentSchema.ts";
import { getApplicationHandler } from "../../../../../../modules/identity/handlers/getApplicationHandler.ts";
import { getApplicationPathSchema } from "../../../../../../modules/identity/schemas/getApplicationPathSchema.ts";
import { getApplicationQuerySchema } from "../../../../../../modules/identity/schemas/getApplicationQuerySchema.ts";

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
    return getApplicationHandler(readRequestContext(event), { path, query });
  },
});

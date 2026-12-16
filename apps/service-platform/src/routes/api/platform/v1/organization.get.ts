import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedQuery } from "../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../http/readRequestContext.ts";
import {
  getOrganizationHandler,
  getOrganizationQuerySchema,
  organizationsDocumentSchema,
} from "../../../../modules/tenancy/index.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getOrganization",
    tags: ["organization"],
    summary: "Get your organization",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ name: "fields[organizations]", in: "query", schema: { type: "string" } }],
    responses: {
      "200": {
        description: "OK",
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/OrganizationsDocument" } },
        },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-permission": "platform.view_directory",
  },
});

/** `GET /organization`: the organization of the host, for its members. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getOrganization",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: organizationsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const query = await readValidatedQuery(event, { schema: getOrganizationQuerySchema });
    return getOrganizationHandler(readRequestContext(event), { query });
  },
});

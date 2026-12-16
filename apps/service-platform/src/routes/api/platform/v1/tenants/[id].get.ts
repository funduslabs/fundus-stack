import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath, readValidatedQuery } from "../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../http/readRequestContext.ts";
import {
  getTenantHandler,
  getTenantPathSchema,
  getTenantQuerySchema,
} from "../../../../../modules/tenancy/index.ts";
import { tenantsDocumentSchema } from "../../../../../shared/schemas/tenantsDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getTenant",
    tags: ["operator"],
    summary: "Get a tenant",
    servers: [
      {
        url: "https://{operatorHost}",
        description:
          "Operator address (`platform.operatorAddress`): no tenant; operators sign in and work here.",
        variables: { operatorHost: { default: "example.com" } },
      },
    ],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { name: "fields[tenants]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/TenantsDocument" } } },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ operatorSession: [] }],
    "x-fundus-permission": "operator",
  },
});

/** `GET /tenants/{id}`: Get a tenant. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getTenant",
      servers: ["operatorHost"],
      security: [["operatorSession"]],
      permission: "operator",
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: tenantsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, getTenantPathSchema);
    const query = await readValidatedQuery(event, { schema: getTenantQuerySchema });
    return getTenantHandler(readRequestContext(event), { path, query });
  },
});

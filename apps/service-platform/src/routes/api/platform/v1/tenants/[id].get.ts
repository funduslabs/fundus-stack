import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath } from "../../../../../services/readValidatedPath.ts";
import { readValidatedQuery } from "../../../../../services/readValidatedQuery.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { getTenantHandler } from "../../../../../modules/tenancy/services/getTenantHandler.ts";
import { getTenantPathSchema } from "../../../../../modules/tenancy/schemas/getTenantPathSchema.ts";
import { getTenantQuerySchema } from "../../../../../modules/tenancy/schemas/getTenantQuerySchema.ts";
import { tenantsDocumentSchema } from "../../../../../schemas/tenantsDocumentSchema.ts";
import { orThrowHttpError } from "../../../../../services/orThrowHttpError.ts";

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
    security: [{ productJwt: [] }],
    "x-fundus-permission": "operator",
  },
});

/** `GET /tenants/{id}`: Get a tenant. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getTenant",
      security: [["productJwt"]],
      permission: "operator",
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: tenantsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, getTenantPathSchema);
    const query = await readValidatedQuery(event, { schema: getTenantQuerySchema });
    return getTenantHandler(orThrowHttpError(readRequestContext(event)), { path, query });
  },
});

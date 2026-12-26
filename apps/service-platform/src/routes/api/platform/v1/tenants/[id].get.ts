import {
  JSON_API_MEDIA_TYPE,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { getTenantHandler } from "../../../../../modules/tenancy/services/getTenantHandler.ts";
import { getTenantPathSchema } from "../../../../../modules/tenancy/schemas/getTenantPathSchema.ts";
import { getTenantQuerySchema } from "../../../../../modules/tenancy/schemas/getTenantQuerySchema.ts";
import { tenantsDocumentSchema } from "../../../../../schemas/tenantsDocumentSchema.ts";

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
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: tenantsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, getTenantPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: getTenantQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await getTenantHandler(context.value, { path: path.value, query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

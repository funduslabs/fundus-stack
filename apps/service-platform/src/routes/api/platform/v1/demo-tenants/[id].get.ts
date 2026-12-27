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
import { getDemoTenantHandler } from "../../../../../modules/tenancy/services/getDemoTenantHandler.ts";
import { getDemoTenantPathSchema } from "../../../../../modules/tenancy/schemas/getDemoTenantPathSchema.ts";
import { getDemoTenantQuerySchema } from "../../../../../modules/tenancy/schemas/getDemoTenantQuerySchema.ts";
import { demoTenantsDocumentSchema } from "../../../../../modules/tenancy/schemas/demoTenantsDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getDemoTenant",
    tags: ["demos"],
    summary: "Get a demo",
    description:
      "A tenant that is no demo is 404, like one that does not exist. Only for the service that manages the demos (`platform.demos.service`); without it the operation is 404.",
    servers: [
      {
        url: "https://{internalHost}",
        description:
          "Internal address (`platform.internalAddress`): only services of the installation reach it, with their client certificate. At every other address the operation is 404.",
        variables: { internalHost: { default: "fundus-platform:3000" } },
      },
    ],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { name: "fields[demo-tenants]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/DemoTenantsDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "demos",
  },
});

/** `GET /demo-tenants/{id}`: Get a demo. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getDemoTenant",
      security: [["productJwt"]],
      permission: "demos",
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: demoTenantsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, getDemoTenantPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: getDemoTenantQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await getDemoTenantHandler(context.value, { path: path.value, query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

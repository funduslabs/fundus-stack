import { JSON_API_MEDIA_TYPE, readValidatedQuery, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { listDemoTenantsHandler } from "../../../../../modules/tenancy/services/listDemoTenantsHandler.ts";
import { listDemoTenantsQuerySchema } from "../../../../../modules/tenancy/schemas/listDemoTenantsQuerySchema.ts";
import { demoTenantsListDocumentSchema } from "../../../../../modules/tenancy/schemas/demoTenantsListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listDemoTenants",
    tags: ["demos"],
    summary: "List the demos",
    description:
      "Every tenant that is marked as a demo, oldest first, also those an operator created; never another tenant. Only for the service that manages the demos (`platform.demos.service`); without it the operation is 404.",
    servers: [
      {
        url: "https://{internalHost}",
        description:
          "Internal address (`platform.internalAddress`): only services of the installation reach it, with their client certificate. At every other address the operation is 404.",
        variables: { internalHost: { default: "fundus-platform:3000" } },
      },
    ],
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
        name: "filter[slug]",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated values match any.",
      },
      { name: "fields[demo-tenants]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/DemoTenantsListDocument" } },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "demos",
  },
});

/** `GET /demo-tenants`: List the demos. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listDemoTenants",
      security: [["productJwt"]],
      permission: "demos",
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: demoTenantsListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: listDemoTenantsQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await listDemoTenantsHandler(context.value, query.value);
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

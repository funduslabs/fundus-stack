import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath, readValidatedQuery } from "../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../http/middlewares/operationMiddleware.ts";
import { operationResponses } from "../../../../../../http/middlewares/operationResponses.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import { customerModulesDocumentSchema } from "../../../../../../modules/registry/schemas/customerModulesDocumentSchema.ts";
import { getCustomerModuleHandler } from "../../../../../../modules/registry/handlers/getCustomerModuleHandler.ts";
import { getCustomerModulePathSchema } from "../../../../../../modules/registry/schemas/getCustomerModulePathSchema.ts";
import { getCustomerModuleQuerySchema } from "../../../../../../modules/registry/schemas/getCustomerModuleQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getCustomerModule",
    tags: ["customer-modules"],
    summary: "Get a customer module",
    description: "Needs `platform.manage_modules`. A module of another organization is 404.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { name: "fields[customer-modules]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/CustomerModulesDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_modules",
  },
});

/** `GET /organization/customer-modules/{id}`: Get a customer module. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getCustomerModule",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: customerModulesDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, getCustomerModulePathSchema);
    const query = await readValidatedQuery(event, { schema: getCustomerModuleQuerySchema });
    return getCustomerModuleHandler(readRequestContext(event), { path, query });
  },
});

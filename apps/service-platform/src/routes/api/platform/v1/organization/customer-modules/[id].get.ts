import {
  JSON_API_MEDIA_TYPE,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { customerModulesDocumentSchema } from "../../../../../../modules/registry/schemas/customerModulesDocumentSchema.ts";
import { getCustomerModuleHandler } from "../../../../../../modules/registry/services/getCustomerModuleHandler.ts";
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
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: customerModulesDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, getCustomerModulePathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: getCustomerModuleQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await getCustomerModuleHandler(context.value, { path: path.value, query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

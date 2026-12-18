import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedQuery } from "../../../../../../services/readValidatedQuery.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { customerModulesListDocumentSchema } from "../../../../../../modules/registry/schemas/customerModulesListDocumentSchema.ts";
import { listCustomerModulesHandler } from "../../../../../../modules/registry/services/listCustomerModulesHandler.ts";
import { listCustomerModulesQuerySchema } from "../../../../../../modules/registry/schemas/listCustomerModulesQuerySchema.ts";
import { orThrowHttpError } from "../../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listCustomerModules",
    tags: ["customer-modules"],
    summary: "List customer modules",
    description: "Needs `platform.manage_modules`. Default order: by registration.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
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
        name: "sort",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated, `-` for descending. Fields: `slug`, `createdAt`.",
      },
      { name: "fields[customer-modules]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": {
            schema: { $ref: "#/components/schemas/CustomerModulesListDocument" },
          },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_modules",
  },
});

/** `GET /organization/customer-modules`: List customer modules. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listCustomerModules",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: customerModulesListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const query = await readValidatedQuery(event, { schema: listCustomerModulesQuerySchema });
    return listCustomerModulesHandler(orThrowHttpError(readRequestContext(event)), { query });
  },
});

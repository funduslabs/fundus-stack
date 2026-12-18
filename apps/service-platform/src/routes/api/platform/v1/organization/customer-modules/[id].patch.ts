import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedHeaders } from "../../../../../../services/readValidatedHeaders.ts";
import { readValidatedPath } from "../../../../../../services/readValidatedPath.ts";
import { readValidatedQuery } from "../../../../../../services/readValidatedQuery.ts";
import { readValidatedRequestBody } from "../../../../../../services/readValidatedRequestBody.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { customerModulesDocumentSchema } from "../../../../../../modules/registry/schemas/customerModulesDocumentSchema.ts";
import { customerModulesUpdateDocumentSchema } from "../../../../../../modules/registry/schemas/customerModulesUpdateDocumentSchema.ts";
import { updateCustomerModuleHandler } from "../../../../../../modules/registry/services/updateCustomerModuleHandler.ts";
import { updateCustomerModuleHeadersSchema } from "../../../../../../modules/registry/schemas/updateCustomerModuleHeadersSchema.ts";
import { updateCustomerModulePathSchema } from "../../../../../../modules/registry/schemas/updateCustomerModulePathSchema.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";
import { orThrowHttpError } from "../../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "updateCustomerModule",
    tags: ["customer-modules"],
    summary: "Change, disable or enable a customer module",
    description:
      "Changes `name`, `description`, `url` or `status` (`disabled`: the module is off, not in the module list and not served); the slug never changes. `url` follows the rules of registering a module (422). Needs `platform.manage_modules`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IfMatch" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": {
          schema: { $ref: "#/components/schemas/CustomerModulesUpdateDocument" },
        },
      },
    },
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/CustomerModulesDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "428": { $ref: "#/components/responses/PreconditionRequired" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_modules",
    "x-fundus-events": ["platform.customer_module.updated"],
  },
});

/** `PATCH /organization/customer-modules/{id}`: Change, disable or enable a customer module. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "updateCustomerModule",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: customerModulesDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, updateCustomerModulePathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, updateCustomerModuleHeadersSchema);
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: customerModulesUpdateDocumentSchema,
    });
    return updateCustomerModuleHandler(orThrowHttpError(readRequestContext(event)), { path, headers, body });
  },
});

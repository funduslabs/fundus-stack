import { readValidatedHeaders } from "../../../../../../services/readValidatedHeaders.ts";
import { readValidatedPath } from "../../../../../../services/readValidatedPath.ts";
import { readValidatedQuery } from "../../../../../../services/readValidatedQuery.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { deleteCustomerModuleHandler } from "../../../../../../modules/registry/services/deleteCustomerModuleHandler.ts";
import { deleteCustomerModuleHeadersSchema } from "../../../../../../modules/registry/schemas/deleteCustomerModuleHeadersSchema.ts";
import { deleteCustomerModulePathSchema } from "../../../../../../modules/registry/schemas/deleteCustomerModulePathSchema.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";
import { orThrowHttpError } from "../../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "deleteCustomerModule",
    tags: ["customer-modules"],
    summary: "Delete a customer module",
    description:
      "Removes the registration; the gateway no longer reaches the module. Needs `platform.manage_modules`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IfMatch" }],
    responses: {
      "204": { $ref: "#/components/responses/NoContent" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "428": { $ref: "#/components/responses/PreconditionRequired" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_modules",
    "x-fundus-events": ["platform.customer_module.deleted"],
  },
});

/** `DELETE /organization/customer-modules/{id}`: Delete a customer module. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "deleteCustomerModule",
      security: [["productJwt"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, deleteCustomerModulePathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, deleteCustomerModuleHeadersSchema);
    return deleteCustomerModuleHandler(orThrowHttpError(readRequestContext(event)), { path, headers });
  },
});

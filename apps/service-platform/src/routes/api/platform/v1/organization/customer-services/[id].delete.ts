import {
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { deleteCustomerServiceHandler } from "../../../../../../modules/registry/services/deleteCustomerServiceHandler.ts";
import { deleteCustomerServiceHeadersSchema } from "../../../../../../modules/registry/schemas/deleteCustomerServiceHeadersSchema.ts";
import { deleteCustomerServicePathSchema } from "../../../../../../modules/registry/schemas/deleteCustomerServicePathSchema.ts";
import { ACCESS_OPERATIONS } from "../../../../../../modules/access/services/ACCESS_OPERATIONS.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "deleteCustomerService",
    tags: ["customer-services"],
    summary: "Delete a customer service",
    description:
      "Removes the registration; the gateway no longer reaches the service, its service account delivers no events any more, and its permissions leave every role and assignment of the organization. Needs `platform.manage_services`.",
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
    "x-fundus-permission": "platform.manage_services",
    "x-fundus-events": ["platform.customer_service.deleted"],
  },
});

/** `DELETE /organization/customer-services/{id}`: Delete a customer service. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "deleteCustomerService",
      security: [["productJwt"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, deleteCustomerServicePathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, deleteCustomerServiceHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const result = await deleteCustomerServiceHandler(context.value, {
      path: path.value,
      headers: headers.value,
      access: ACCESS_OPERATIONS,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

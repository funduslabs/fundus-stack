import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedHeaders } from "../../../../../../services/readValidatedHeaders.ts";
import { readValidatedPath } from "../../../../../../services/readValidatedPath.ts";
import { readValidatedQuery } from "../../../../../../services/readValidatedQuery.ts";
import { readValidatedRequestBody } from "../../../../../../services/readValidatedRequestBody.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { customerServicesDocumentSchema } from "../../../../../../modules/registry/schemas/customerServicesDocumentSchema.ts";
import { customerServicesUpdateDocumentSchema } from "../../../../../../modules/registry/schemas/customerServicesUpdateDocumentSchema.ts";
import { updateCustomerServiceHandler } from "../../../../../../modules/registry/services/updateCustomerServiceHandler.ts";
import { updateCustomerServiceHeadersSchema } from "../../../../../../modules/registry/schemas/updateCustomerServiceHeadersSchema.ts";
import { updateCustomerServicePathSchema } from "../../../../../../modules/registry/schemas/updateCustomerServicePathSchema.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";
import { orThrowHttpError } from "../../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "updateCustomerService",
    tags: ["customer-services"],
    summary: "Change, disable or enable a customer service",
    description:
      "Changes `url`, `certificateAuthority`, `status` (`disabled`: the gateway forwards no call to the service) or the relationship `serviceAccount`; the slug never changes. `url`, `certificateAuthority` and `serviceAccount` follow the rules of registering a service (403, 409, 422); the account named before delivers no events of the service any more. Needs `platform.manage_services`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IfMatch" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": {
          schema: { $ref: "#/components/schemas/CustomerServicesUpdateDocument" },
        },
      },
    },
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/CustomerServicesDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "428": { $ref: "#/components/responses/PreconditionRequired" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_services",
    "x-fundus-events": ["platform.customer_service.updated"],
  },
});

/** `PATCH /organization/customer-services/{id}`: Change, disable or enable a customer service. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "updateCustomerService",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: customerServicesDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, updateCustomerServicePathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, updateCustomerServiceHeadersSchema);
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: customerServicesUpdateDocumentSchema,
    });
    return updateCustomerServiceHandler(orThrowHttpError(readRequestContext(event)), { path, headers, body });
  },
});

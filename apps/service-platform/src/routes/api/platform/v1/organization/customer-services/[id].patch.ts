import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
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

defineRouteMeta({
  openAPI: {
    operationId: "updateCustomerService",
    tags: ["customer-services"],
    summary: "Change, disable or enable a customer service",
    description:
      "Changes `url`, `certificateAuthority`, `status` (`disabled`: the gateway forwards no call to the service) or the relationship `serviceAccount`; the slug never changes. `url`, `certificateAuthority` and `serviceAccount` follow the rules of registering a service (403, 409, 422); the account named before delivers no events of the service any more. Needs `platform.manage_services`. In a demo it is 403 `feature_off_in_demo`.",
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
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: customerServicesDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, updateCustomerServicePathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, updateCustomerServiceHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: customerServicesUpdateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await updateCustomerServiceHandler(context.value, {
      path: path.value,
      headers: headers.value,
      body: body.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

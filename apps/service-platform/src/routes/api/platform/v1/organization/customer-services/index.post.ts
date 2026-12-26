import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../../services/idempotency.ts";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { createCustomerServiceHandler } from "../../../../../../modules/registry/services/createCustomerServiceHandler.ts";
import { createCustomerServiceHeadersSchema } from "../../../../../../modules/registry/schemas/createCustomerServiceHeadersSchema.ts";
import { customerServicesCreateDocumentSchema } from "../../../../../../modules/registry/schemas/customerServicesCreateDocumentSchema.ts";
import { customerServicesDocumentSchema } from "../../../../../../modules/registry/schemas/customerServicesDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createCustomerService",
    tags: ["customer-services"],
    summary: "Register a customer service",
    description:
      "Registers a service the customer runs itself. `slug` starts with `x-` and is unique in the organization (409 `customer_service_slug_taken`); it never changes. `url` must be `https` without user name, password, query or fragment, and `certificateAuthority` the PEM of the certificate authority of the server certificate (one or more certificates that are certificate authorities and have not expired); otherwise 422 with `source.pointer`. The service is reachable only for this organization, through the gateway over mTLS. The relationship `serviceAccount` names the service account with whose access token the service delivers its events (`POST /events`); it needs `platform.manage_service_accounts` too (403), the account must be one of the organization (422) and of no other customer service (409 `conflict`). Needs `platform.manage_services`. In a demo it is 403 `feature_off_in_demo`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/IdempotencyKey" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": {
          schema: { $ref: "#/components/schemas/CustomerServicesCreateDocument" },
        },
      },
    },
    responses: {
      "201": {
        description: "Created",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/CustomerServicesDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "409": { $ref: "#/components/responses/Conflict" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_services",
    "x-fundus-events": ["platform.customer_service.created"],
  },
});

/** `POST /organization/customer-services`: Register a customer service. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "createCustomerService",
      security: [["productJwt"]],
    }),
    idempotency(),
    operationResponses({
      "201": { contentType: JSON_API_MEDIA_TYPE, schema: customerServicesDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, createCustomerServiceHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: customerServicesCreateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await createCustomerServiceHandler(context.value, {
      headers: headers.value,
      body: body.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

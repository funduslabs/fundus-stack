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
import { createCustomerModuleHandler } from "../../../../../../modules/registry/services/createCustomerModuleHandler.ts";
import { createCustomerModuleHeadersSchema } from "../../../../../../modules/registry/schemas/createCustomerModuleHeadersSchema.ts";
import { customerModulesCreateDocumentSchema } from "../../../../../../modules/registry/schemas/customerModulesCreateDocumentSchema.ts";
import { customerModulesDocumentSchema } from "../../../../../../modules/registry/schemas/customerModulesDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createCustomerModule",
    tags: ["customer-modules"],
    summary: "Register a customer module",
    description:
      "Registers a module of the user interface that the customer runs itself. `slug` starts with `x-` and is unique in the organization (409 `customer_module_slug_taken`); it never changes. `url` must be `https` without user name, password, query or fragment, otherwise 422 with `source.pointer`. A module is loaded only through the module proxy of this organization, over mTLS, from the next page load on. Needs `platform.manage_modules`, which only the owner holds until an organization assigns it. In a demo it is 403 `feature_off_in_demo`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/IdempotencyKey" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": {
          schema: { $ref: "#/components/schemas/CustomerModulesCreateDocument" },
        },
      },
    },
    responses: {
      "201": {
        description: "Created",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/CustomerModulesDocument" } },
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
    "x-fundus-permission": "platform.manage_modules",
    "x-fundus-events": ["platform.customer_module.created"],
  },
});

/** `POST /organization/customer-modules`: Register a customer module. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "createCustomerModule",
      security: [["productJwt"]],
    }),
    idempotency(),
    operationResponses({
      "201": { contentType: JSON_API_MEDIA_TYPE, schema: customerModulesDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, createCustomerModuleHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: customerModulesCreateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await createCustomerModuleHandler(context.value, {
      headers: headers.value,
      body: body.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

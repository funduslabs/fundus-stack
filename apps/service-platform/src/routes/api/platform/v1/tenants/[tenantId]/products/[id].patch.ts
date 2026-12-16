import { jsonApiMediaType } from "@fundusstack/server";
import {
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  readValidatedRequestBody,
} from "../../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../../http/readRequestContext.ts";
import {
  tenantProductPathSchema,
  tenantProductsDocumentSchema,
  tenantProductsUpdateDocumentSchema,
  updateTenantProductHeadersSchema,
} from "../../../../../../../modules/registry/index.ts";
import { updateTenantProductHandler } from "../../../../../../../modules/operator/index.ts";
import { emptyQuerySchema } from "../../../../../../../shared/schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "updateTenantProduct",
    tags: ["operator"],
    summary: "Enable or disable a product of a tenant",
    description:
      "`enabled: true` enables the product or enterprise extension for the tenant, `enabled: false` disables it. Disabling ends access at once: the gateway answers 404 and every permission of the product is denied. The data and the permissions of the product are kept for at least 30 days, and enabling it again restores them. Sending the current value changes nothing and emits no event. The event goes to the operators' history and, `platform.product.disabled` included, to the product it is about.",
    servers: [
      {
        url: "https://{operatorHost}",
        description:
          "Operator address (`platform.operatorAddress`): no tenant; operators sign in and work here.",
        variables: { operatorHost: { default: "example.com" } },
      },
    ],
    parameters: [
      { name: "tenantId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
      { name: "id", in: "path", required: true, schema: { type: "string" }, description: "Product slug." },
      { $ref: "#/components/parameters/IfMatch" },
    ],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/TenantProductsUpdateDocument" } },
      },
    },
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/TenantProductsDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "428": { $ref: "#/components/responses/PreconditionRequired" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ operatorSession: [] }],
    "x-fundus-permission": "operator",
    "x-fundus-events": ["platform.product.enabled", "platform.product.disabled"],
  },
});

/** `PATCH /tenants/{tenantId}/products/{id}`: Enable or disable a product of a tenant. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "updateTenantProduct",
      servers: ["operatorHost"],
      security: [["operatorSession"]],
      permission: "operator",
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: tenantProductsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, tenantProductPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, updateTenantProductHeadersSchema);
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: tenantProductsUpdateDocumentSchema,
    });
    return updateTenantProductHandler(readRequestContext(event), { path, headers, body });
  },
});

import { jsonApiMediaType } from "@fundusstack/server";
import {
  readValidatedHeaders,
  readValidatedQuery,
  readValidatedRequestBody,
} from "../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../http/middlewares/idempotency.ts";
import { operationMiddleware } from "../../../../../http/middlewares/operationMiddleware.ts";
import { operationResponses } from "../../../../../http/middlewares/operationResponses.ts";
import { readRequestContext } from "../../../../../http/readRequestContext.ts";
import { createTenantHandler } from "../../../../../modules/tenancy/handlers/createTenantHandler.ts";
import { createTenantHeadersSchema } from "../../../../../modules/tenancy/schemas/createTenantHeadersSchema.ts";
import { tenantsCreateDocumentSchema } from "../../../../../modules/tenancy/schemas/tenantsCreateDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../shared/schemas/emptyQuerySchema.ts";
import { tenantsDocumentSchema } from "../../../../../shared/schemas/tenantsDocumentSchema.ts";
import { accessOperations } from "../../../../../modules/access/services/accessOperations.ts";
import { directoryOperations } from "../../../../../modules/directory/services/directoryOperations.ts";
import { registryOperations } from "../../../../../modules/registry/services/registryOperations.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createTenant",
    tags: ["operator"],
    summary: "Create a tenant and invite its owner",
    description:
      "The tenant is reached at its `host`, or at `<slug>.<baseDomain>` when `host` is left out. A slug or an address that is taken is 409. The tenant is `setting_up` until its roles and relationships exist, and `active` when the answer comes in the normal case; a step that fails is repeated and `platform.tenant.ready` tells when the tenant is `active`.",
    servers: [
      {
        url: "https://{operatorHost}",
        description:
          "Operator address (`platform.operatorAddress`): no tenant; operators sign in and work here.",
        variables: { operatorHost: { default: "example.com" } },
      },
    ],
    parameters: [{ $ref: "#/components/parameters/IdempotencyKey" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/TenantsCreateDocument" } },
      },
    },
    responses: {
      "201": {
        description: "Created",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/TenantsDocument" } } },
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
    "x-fundus-permission": "operator",
    "x-fundus-events": ["platform.tenant.created", "platform.tenant.ready"],
  },
});

/** `POST /tenants`: Create a tenant and invite its owner. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "createTenant",
      security: [["productJwt"]],
      permission: "operator",
    }),
    idempotency(),
    operationResponses({
      "201": { contentType: jsonApiMediaType, schema: tenantsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, createTenantHeadersSchema);
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: tenantsCreateDocumentSchema,
    });
    return createTenantHandler(readRequestContext(event), {
      headers,
      body,
      directory: directoryOperations,
      access: accessOperations,
      registry: registryOperations,
    });
  },
});

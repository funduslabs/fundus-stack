import {
  jsonApiMediaType,
  readValidatedHeaders,
  readValidatedQuery,
  readValidatedRequestBody,
} from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import {
  idempotency,
  operationMiddleware,
  operationResponses,
} from "../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../http/readRequestContext.ts";
import {
  createTenantHandler,
  createTenantHeadersSchema,
  tenantsCreateDocumentSchema,
} from "../../../../../modules/tenancy/index.ts";
import { emptyQuerySchema } from "../../../../../shared/schemas/emptyQuerySchema.ts";
import { tenantsDocumentSchema } from "../../../../../shared/schemas/tenantsDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createTenant",
    tags: ["operator"],
    summary: "Create a tenant and invite its owner",
    description: "In `single` mode the operator creates the one tenant once; every later creation is 409.",
    servers: [
      {
        url: "https://{baseHost}",
        description:
          "Base host (`platform.baseUrl` in `single` mode, `platform.baseDomain` in `multi`): no tenant; operators sign in and work here. In `single` mode it is also the tenant host.",
        variables: { baseHost: { default: "example.com" } },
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
      "409": { $ref: "#/components/responses/Conflict" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ operatorSession: [] }],
    "x-fundus-permission": "operator",
    "x-fundus-events": ["tenant.created"],
  },
});

/** `POST /tenants`: Create a tenant and invite its owner. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "createTenant",
      servers: ["baseHost"],
      security: [["operatorSession"]],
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
    return createTenantHandler(readRequestContext(event), { headers, body });
  },
});

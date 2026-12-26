import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../services/idempotency.ts";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { createTenantHandler } from "../../../../../modules/tenancy/services/createTenantHandler.ts";
import { createTenantHeadersSchema } from "../../../../../modules/tenancy/schemas/createTenantHeadersSchema.ts";
import { tenantsCreateDocumentSchema } from "../../../../../modules/tenancy/schemas/tenantsCreateDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../schemas/emptyQuerySchema.ts";
import { tenantsDocumentSchema } from "../../../../../schemas/tenantsDocumentSchema.ts";
import { ACCESS_OPERATIONS } from "../../../../../modules/access/services/ACCESS_OPERATIONS.ts";
import { DIRECTORY_OPERATIONS } from "../../../../../modules/directory/services/DIRECTORY_OPERATIONS.ts";
import { REGISTRY_OPERATIONS } from "../../../../../modules/registry/services/REGISTRY_OPERATIONS.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createTenant",
    tags: ["operator"],
    summary: "Create a tenant and invite its owner",
    description:
      "The tenant is reached at its `host`, or at `<slug>.<baseDomain>` when `host` is left out. A slug or an address that is taken is 409 (`slug_taken`, `host_taken`; the host name of the operator address is always taken). An address the installation reserves for its own hosts (`platform.reservedHosts`, by default `www`, `mail`, `smtp`, `api`, `admin`, `operator`, `mailpit` and `smoke` under `baseDomain` and `demos.baseDomain`) is 409 `host_reserved`, and no tenant is created. With `platform.demos.baseDomain` a demo is at `<slug>.<demos.baseDomain>`: another `host` for a demo is 422, and every other tenant at or below that domain 409 `host_reserved`. A new tenant has no identity provider, so `settings.security.isSsoEnforced: true` is 409 `identity_provider_required`. `isDemo: true` creates a demo, a tenant with an end date: it needs `expiresAt` in the future, and only a demo has one (422 with `source.pointer`); whether a tenant is a demo cannot be changed afterwards. The tenant is `setting_up` until its roles and relationships exist, and `active` when the answer comes in the normal case; a step that fails is repeated and `platform.tenant.ready` tells when the tenant is `active`.",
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
      "201": { contentType: JSON_API_MEDIA_TYPE, schema: tenantsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, createTenantHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: tenantsCreateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await createTenantHandler(context.value, {
      headers: headers.value,
      body: body.value,
      directory: DIRECTORY_OPERATIONS,
      access: ACCESS_OPERATIONS,
      registry: REGISTRY_OPERATIONS,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

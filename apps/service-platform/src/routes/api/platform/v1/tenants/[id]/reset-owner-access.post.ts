import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../../services/idempotency.ts";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { resetUserCredentials } from "../../../../../../modules/identity/services/resetUserCredentials.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { resetOwnerAccessTenantHandler } from "../../../../../../modules/tenancy/services/resetOwnerAccessTenantHandler.ts";
import { resetOwnerAccessTenantHeadersSchema } from "../../../../../../modules/tenancy/schemas/resetOwnerAccessTenantHeadersSchema.ts";
import { resetOwnerAccessTenantPathSchema } from "../../../../../../modules/tenancy/schemas/resetOwnerAccessTenantPathSchema.ts";
import { resetOwnerAccessTenantRequestBodySchema } from "../../../../../../modules/tenancy/schemas/resetOwnerAccessTenantRequestBodySchema.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";
import { tenantsDocumentSchema } from "../../../../../../schemas/tenantsDocumentSchema.ts";
import { DIRECTORY_OPERATIONS } from "../../../../../../modules/directory/services/DIRECTORY_OPERATIONS.ts";

defineRouteMeta({
  openAPI: {
    operationId: "resetOwnerAccessTenant",
    tags: ["operator"],
    summary: "Break-glass: reset a tenant owner's access",
    description:
      "For a tenant whose owners can no longer sign in: deletes the MFA factors and recovery codes of the owner with this email and revokes their sessions, or, if no user has the address, invites it as a new owner. A user with the address who is no active owner is 409 `not_owner`. The event carries the `reason` and is also delivered to the tenant's webhooks.",
    servers: [
      {
        url: "https://{operatorHost}",
        description:
          "Operator address (`platform.operatorAddress`): no tenant; operators sign in and work here.",
        variables: { operatorHost: { default: "example.com" } },
      },
    ],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IdempotencyKey" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": {
          schema: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "attributes"],
                properties: {
                  type: { const: "owner-access-resets" },
                  attributes: {
                    type: "object",
                    required: ["email", "reason"],
                    properties: {
                      email: { type: "string", format: "email" },
                      reason: { type: "string", minLength: 10 },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    responses: {
      "200": {
        description: "OK",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/TenantsDocument" } } },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "operator",
    "x-fundus-events": ["platform.tenant.owner_access_reset"],
  },
});

/** `POST /tenants/{id}/reset-owner-access`: Break-glass: reset a tenant owner's access. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "resetOwnerAccessTenant",
      security: [["productJwt"]],
      permission: "operator",
    }),
    idempotency(),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: tenantsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, resetOwnerAccessTenantPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, resetOwnerAccessTenantHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: resetOwnerAccessTenantRequestBodySchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await resetOwnerAccessTenantHandler(context.value, {
      directory: DIRECTORY_OPERATIONS,
      path: path.value,
      headers: headers.value,
      body: body.value,
      resetUserCredentials,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

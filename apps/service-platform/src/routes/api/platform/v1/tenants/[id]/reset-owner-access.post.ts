import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedHeaders } from "../../../../../../services/readValidatedHeaders.ts";
import { readValidatedPath } from "../../../../../../services/readValidatedPath.ts";
import { readValidatedQuery } from "../../../../../../services/readValidatedQuery.ts";
import { readValidatedRequestBody } from "../../../../../../services/readValidatedRequestBody.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../../services/idempotency.ts";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { resetUserCredentials } from "../../../../../../modules/identity/services/resetUserCredentials.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { resetTenantOwnerAccessHandler } from "../../../../../../modules/tenancy/services/resetTenantOwnerAccessHandler.ts";
import { resetTenantOwnerAccessHeadersSchema } from "../../../../../../modules/tenancy/schemas/resetTenantOwnerAccessHeadersSchema.ts";
import { resetTenantOwnerAccessPathSchema } from "../../../../../../modules/tenancy/schemas/resetTenantOwnerAccessPathSchema.ts";
import { resetTenantOwnerAccessRequestBodySchema } from "../../../../../../modules/tenancy/schemas/resetTenantOwnerAccessRequestBodySchema.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";
import { tenantsDocumentSchema } from "../../../../../../schemas/tenantsDocumentSchema.ts";
import { directoryOperations } from "../../../../../../modules/directory/services/directoryOperations.ts";
import { orThrowHttpError } from "../../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "resetTenantOwnerAccess",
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
      operationId: "resetTenantOwnerAccess",
      security: [["productJwt"]],
      permission: "operator",
    }),
    idempotency(),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: tenantsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, resetTenantOwnerAccessPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, resetTenantOwnerAccessHeadersSchema);
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: resetTenantOwnerAccessRequestBodySchema,
    });
    return resetTenantOwnerAccessHandler(orThrowHttpError(readRequestContext(event)), {
      directory: directoryOperations,
      path,
      headers,
      body,
      resetUserCredentials,
    });
  },
});

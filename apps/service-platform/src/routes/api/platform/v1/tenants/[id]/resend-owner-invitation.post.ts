import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../../services/idempotency.ts";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { resendOwnerInvitationTenantHandler } from "../../../../../../modules/tenancy/services/resendOwnerInvitationTenantHandler.ts";
import { resendOwnerInvitationTenantHeadersSchema } from "../../../../../../modules/tenancy/schemas/resendOwnerInvitationTenantHeadersSchema.ts";
import { resendOwnerInvitationTenantPathSchema } from "../../../../../../modules/tenancy/schemas/resendOwnerInvitationTenantPathSchema.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";
import { tenantsDocumentSchema } from "../../../../../../schemas/tenantsDocumentSchema.ts";
import { DIRECTORY_OPERATIONS } from "../../../../../../modules/directory/services/DIRECTORY_OPERATIONS.ts";

defineRouteMeta({
  openAPI: {
    operationId: "resendOwnerInvitationTenant",
    tags: ["operator"],
    summary: "Send the owner's invitation again",
    description:
      "Mails the owner invitation of the tenant again, with a new link and a new expiry; the old link stops working. A tenant whose owner accepted the invitation is 409: reset the owner's access instead.",
    servers: [
      {
        url: "https://{operatorHost}",
        description:
          "Operator address (`platform.operatorAddress`): no tenant; operators sign in and work here.",
        variables: { operatorHost: { default: "example.com" } },
      },
    ],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IdempotencyKey" }],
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
    "x-fundus-events": ["platform.tenant.owner_invitation_resent"],
  },
});

/** `POST /tenants/{id}/resend-owner-invitation`: Send the owner's invitation again. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "resendOwnerInvitationTenant",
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
    const path = await readValidatedPath(event, resendOwnerInvitationTenantPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, resendOwnerInvitationTenantHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const result = await resendOwnerInvitationTenantHandler(context.value, {
      path: path.value,
      headers: headers.value,
      directory: DIRECTORY_OPERATIONS,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

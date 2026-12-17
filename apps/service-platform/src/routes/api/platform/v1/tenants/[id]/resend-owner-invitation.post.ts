import { jsonApiMediaType } from "@fundusstack/server";
import {
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
} from "../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../../http/middlewares/idempotency.ts";
import { operationMiddleware } from "../../../../../../http/middlewares/operationMiddleware.ts";
import { operationResponses } from "../../../../../../http/middlewares/operationResponses.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import { resendTenantOwnerInvitationHandler } from "../../../../../../modules/tenancy/handlers/resendTenantOwnerInvitationHandler.ts";
import { resendTenantOwnerInvitationHeadersSchema } from "../../../../../../modules/tenancy/schemas/resendTenantOwnerInvitationHeadersSchema.ts";
import { resendTenantOwnerInvitationPathSchema } from "../../../../../../modules/tenancy/schemas/resendTenantOwnerInvitationPathSchema.ts";
import { emptyQuerySchema } from "../../../../../../shared/schemas/emptyQuerySchema.ts";
import { tenantsDocumentSchema } from "../../../../../../shared/schemas/tenantsDocumentSchema.ts";
import { directoryOperations } from "../../../../../../modules/directory/services/directoryOperations.ts";

defineRouteMeta({
  openAPI: {
    operationId: "resendTenantOwnerInvitation",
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
      operationId: "resendTenantOwnerInvitation",
      security: [["productJwt"]],
      permission: "operator",
    }),
    idempotency(),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: tenantsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, resendTenantOwnerInvitationPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, resendTenantOwnerInvitationHeadersSchema);
    return resendTenantOwnerInvitationHandler(readRequestContext(event), {
      path,
      headers,
      directory: directoryOperations,
    });
  },
});

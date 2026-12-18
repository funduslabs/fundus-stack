import {
  jsonApiMediaType,
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../../services/idempotency.ts";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { resendTenantOwnerInvitationHandler } from "../../../../../../modules/tenancy/services/resendTenantOwnerInvitationHandler.ts";
import { resendTenantOwnerInvitationHeadersSchema } from "../../../../../../modules/tenancy/schemas/resendTenantOwnerInvitationHeadersSchema.ts";
import { resendTenantOwnerInvitationPathSchema } from "../../../../../../modules/tenancy/schemas/resendTenantOwnerInvitationPathSchema.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";
import { tenantsDocumentSchema } from "../../../../../../schemas/tenantsDocumentSchema.ts";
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
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, resendTenantOwnerInvitationPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, resendTenantOwnerInvitationHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const result = await resendTenantOwnerInvitationHandler(context.value, {
      path: path.value,
      headers: headers.value,
      directory: directoryOperations,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

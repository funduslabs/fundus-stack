import { jsonApiMediaType } from "@fundusstack/server";
import {
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
} from "../../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import {
  idempotency,
  operationMiddleware,
  operationResponses,
} from "../../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../../http/readRequestContext.ts";
import {
  invitationsDocumentSchema,
  resendInvitationHandler,
  resendInvitationHeadersSchema,
  resendInvitationPathSchema,
} from "../../../../../../../modules/directory/index.ts";
import { emptyQuerySchema } from "../../../../../../../shared/schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "resendInvitation",
    tags: ["invitations"],
    summary: "Resend an invitation with a new expiry",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IdempotencyKey" }],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/InvitationsDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-permission": "platform.manage_users",
    "x-fundus-events": ["platform.invitation.resent"],
  },
});

/** `POST /organization/invitations/{id}/resend`: Resend an invitation with a new expiry. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "resendInvitation",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    idempotency(),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: invitationsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, resendInvitationPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, resendInvitationHeadersSchema);
    return resendInvitationHandler(readRequestContext(event), { path, headers });
  },
});

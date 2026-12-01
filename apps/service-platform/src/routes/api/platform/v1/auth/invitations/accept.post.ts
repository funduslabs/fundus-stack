import { jsonApiMediaType, readValidatedQuery, readValidatedRequestBody } from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import {
  acceptInvitationHandler,
  acceptInvitationRequestBodySchema,
  signInsDocumentSchema,
} from "../../../../../../modules/identity/index.ts";
import { emptyQuerySchema } from "../../../../../../shared/schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "acceptInvitation",
    tags: ["auth"],
    summary: "Accept an invitation and sign in",
    description:
      "The token is in the body, never in the path, so it does not reach access logs. The invitation link proves the address, so no email code follows: the returned sign-in is `completed`, or `mfa_enrollment_required` when the tenant requires MFA.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    requestBody: {
      required: true,
      content: {
        "application/json": {
          schema: {
            type: "object",
            required: ["token", "displayName"],
            properties: { token: { type: "string" }, displayName: { type: "string" } },
          },
        },
      },
    },
    responses: {
      "201": {
        description: "Created",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SignInsDocument" } } },
      },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [],
    "x-fundus-permission": "public",
    "x-fundus-events": ["user.created", "session.created", "role.assigned", "team.member_added"],
  },
});

/** `POST /auth/invitations/accept`: Accept an invitation and sign in. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({ operationId: "acceptInvitation", servers: ["tenantHost"], security: [] }),
    operationResponses({ "201": { contentType: jsonApiMediaType, schema: signInsDocumentSchema } }),
  ],
  handler: async (event) => {
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const body = await readValidatedRequestBody(event, {
      contentType: "application/json",
      schema: acceptInvitationRequestBodySchema,
    });
    return acceptInvitationHandler(readRequestContext(event), { body });
  },
});

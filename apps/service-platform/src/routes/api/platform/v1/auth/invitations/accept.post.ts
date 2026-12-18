import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedQuery } from "../../../../../../services/readValidatedQuery.ts";
import { readValidatedRequestBody } from "../../../../../../services/readValidatedRequestBody.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../../services/idempotency.ts";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { acceptInvitationHandler } from "../../../../../../modules/identity/services/acceptInvitationHandler.ts";
import { invitationAcceptancesCreateDocumentSchema } from "../../../../../../modules/identity/schemas/invitationAcceptancesCreateDocumentSchema.ts";
import { signInsDocumentSchema } from "../../../../../../modules/identity/schemas/signInsDocumentSchema.ts";
import { acceptInvitationToken } from "../../../../../../modules/directory/services/acceptInvitationToken.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";
import { accessOperations } from "../../../../../../modules/access/services/accessOperations.ts";
import { orThrowHttpError } from "../../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "acceptInvitation",
    tags: ["auth"],
    summary: "Accept an invitation and sign in",
    description:
      "The token is in the body, never in the path, so it does not reach access logs. The invitation link proves the address, so no email code follows: the returned sign-in is `completed`, or `mfa_enrollment_required` when the tenant requires MFA. A retry with the same `Idempotency-Key` is `409`: the answer sets a session cookie and is not kept.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/IdempotencyKey" }],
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
                  type: { const: "invitation-acceptances" },
                  attributes: {
                    type: "object",
                    required: ["token", "displayName"],
                    properties: { token: { type: "string" }, displayName: { type: "string" } },
                  },
                },
              },
            },
          },
        },
      },
    },
    responses: {
      "201": {
        description: "Created",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SignInsDocument" } } },
      },
      "409": { $ref: "#/components/responses/Conflict" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [],
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "public",
    "x-fundus-events": [
      "platform.user.created",
      "platform.session.created",
      "platform.role.assigned",
      "platform.team.member_added",
    ],
  },
});

/** `POST /auth/invitations/accept`: Accept an invitation and sign in. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({ operationId: "acceptInvitation", security: [] }),
    idempotency({ replay: "conflict" }),
    operationResponses({ "201": { contentType: jsonApiMediaType, schema: signInsDocumentSchema } }),
  ],
  handler: async (event) => {
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: invitationAcceptancesCreateDocumentSchema,
    });
    return acceptInvitationHandler(orThrowHttpError(readRequestContext(event)), {
      body,
      acceptInvitationToken: (context, input) =>
        acceptInvitationToken(context, { ...input, access: accessOperations }),
    });
  },
});

import {
  JSON_API_MEDIA_TYPE,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../../services/idempotency.ts";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { createInvitationAcceptanceHandler } from "../../../../../../modules/identity/services/createInvitationAcceptanceHandler.ts";
import { invitationAcceptancesCreateDocumentSchema } from "../../../../../../modules/identity/schemas/invitationAcceptancesCreateDocumentSchema.ts";
import { signInsDocumentSchema } from "../../../../../../modules/identity/schemas/signInsDocumentSchema.ts";
import { acceptInvitationToken } from "../../../../../../modules/directory/services/acceptInvitationToken.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";
import { ACCESS_OPERATIONS } from "../../../../../../modules/access/services/ACCESS_OPERATIONS.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createInvitationAcceptance",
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

/** `POST /auth/invitation-acceptances`: Accept an invitation and sign in. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({ operationId: "createInvitationAcceptance", security: [] }),
    idempotency({ replay: "conflict" }),
    operationResponses({ "201": { contentType: JSON_API_MEDIA_TYPE, schema: signInsDocumentSchema } }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: invitationAcceptancesCreateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await createInvitationAcceptanceHandler(context.value, {
      body: body.value,
      acceptInvitationToken: (requestContext, input) =>
        acceptInvitationToken(requestContext, { ...input, access: ACCESS_OPERATIONS }),
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

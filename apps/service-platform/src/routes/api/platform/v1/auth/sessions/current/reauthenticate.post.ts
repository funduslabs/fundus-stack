import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../../../services/idempotency.ts";
import { operationMiddleware } from "../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../services/readRequestContext.ts";
import { reauthenticateCurrentSessionHandler } from "../../../../../../../modules/identity/services/reauthenticateCurrentSessionHandler.ts";
import { reauthenticateCurrentSessionHeadersSchema } from "../../../../../../../modules/identity/schemas/reauthenticateCurrentSessionHeadersSchema.ts";
import { reauthenticateCurrentSessionRequestBodySchema } from "../../../../../../../modules/identity/schemas/reauthenticateCurrentSessionRequestBodySchema.ts";
import { sessionsDocumentSchema } from "../../../../../../../modules/identity/schemas/sessionsDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "reauthenticateCurrentSession",
    tags: ["auth", "mfa"],
    summary: "Confirm the current session with an authenticator or recovery code",
    description:
      "Step-up before sensitive MFA changes (`403 reauthentication_required`). A code of any of the caller's active authenticator apps, or one of their recovery codes, which is then spent, sets `authenticatedAt` of the session to now. Sensitive operations accept a session whose `authenticatedAt` is at most 10 minutes old, so a sign-in with MFA in the last 10 minutes counts as well. A user without an active factor gets 409 `no_active_factor` and signs in again instead (`DELETE /auth/sessions/current`, then `POST /auth/sign-ins`). A wrong code returns 422; after 5 wrong codes the session is revoked. Browser session only, like every MFA operation.",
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
                  type: { const: "mfa-codes" },
                  attributes: {
                    type: "object",
                    properties: {
                      code: { type: "string", pattern: "^[0-9]{6}$" },
                      recoveryCode: { type: "string" },
                    },
                    minProperties: 1,
                    maxProperties: 1,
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
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SessionsDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "409": { $ref: "#/components/responses/Conflict" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }],
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "self",
    "x-fundus-events": [
      "platform.session.reauthenticated",
      "platform.session.reauthentication_failed",
      "platform.session.revoked",
    ],
  },
});

/** `POST /auth/sessions/current/reauthenticate`: Confirm the current session with an authenticator or recovery code. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "reauthenticateCurrentSession",
      security: [["sessionCookie"]],
    }),
    idempotency(),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: sessionsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, reauthenticateCurrentSessionHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: reauthenticateCurrentSessionRequestBodySchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await reauthenticateCurrentSessionHandler(context.value, {
      headers: headers.value,
      body: body.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

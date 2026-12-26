import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../../../services/idempotency.ts";
import { operationMiddleware } from "../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../services/readRequestContext.ts";
import { verifyMfaSignInHandler } from "../../../../../../../modules/identity/services/verifyMfaSignInHandler.ts";
import { verifyMfaSignInHeadersSchema } from "../../../../../../../modules/identity/schemas/verifyMfaSignInHeadersSchema.ts";
import { verifyMfaSignInPathSchema } from "../../../../../../../modules/identity/schemas/verifyMfaSignInPathSchema.ts";
import { verifyMfaSignInRequestBodySchema } from "../../../../../../../modules/identity/schemas/verifyMfaSignInRequestBodySchema.ts";
import { verifyMfaSignInResponse200Schema } from "../../../../../../../modules/identity/schemas/verifyMfaSignInResponse200Schema.ts";
import { emptyQuerySchema } from "../../../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "verifyMfaSignIn",
    tags: ["auth"],
    summary: "Verify an authenticator code or a recovery code",
    description:
      "Completes the sign-in and sets the session cookie. After enrolment the factor becomes active and recovery codes are returned once in `meta.credential`. A used recovery code is spent. A sign-in is bound to the browser that started it (interaction cookie); no other client can complete it. For `principalType: operator` the same operation signs in an operator on the operator address and emits the `operator_`-prefixed event types.",
    servers: [
      { url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } },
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
          "application/vnd.api+json": {
            schema: {
              allOf: [
                { $ref: "#/components/schemas/SignInsDocument" },
                { type: "object", properties: { meta: { $ref: "#/components/schemas/RecoveryCodesMeta" } } },
              ],
            },
          },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [],
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "public",
    "x-fundus-events": [
      "platform.session.created",
      "platform.sign_in.failed",
      "platform.mfa_factor.activated",
      "platform.recovery_codes.generated",
      "platform.operator_session.created",
      "platform.operator_sign_in.failed",
      "platform.operator_mfa_factor.activated",
      "platform.operator_recovery_codes.generated",
    ],
  },
});

/** `POST /auth/sign-ins/{id}/verify-mfa`: Verify an authenticator code or a recovery code. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "verifyMfaSignIn",
      security: [],
    }),
    idempotency({ replay: "conflict" }),
    operationResponses({
      "200": {
        contentType: JSON_API_MEDIA_TYPE,
        schema: verifyMfaSignInResponse200Schema,
        headers: ["ETag"],
      },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, verifyMfaSignInPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, verifyMfaSignInHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: verifyMfaSignInRequestBodySchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await verifyMfaSignInHandler(context.value, {
      path: path.value,
      headers: headers.value,
      body: body.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

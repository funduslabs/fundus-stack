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
import { signInsDocumentSchema } from "../../../../../../../modules/identity/schemas/signInsDocumentSchema.ts";
import { verifyEmailCodeSignInHandler } from "../../../../../../../modules/identity/services/verifyEmailCodeSignInHandler.ts";
import { verifyEmailCodeSignInHeadersSchema } from "../../../../../../../modules/identity/schemas/verifyEmailCodeSignInHeadersSchema.ts";
import { verifyEmailCodeSignInPathSchema } from "../../../../../../../modules/identity/schemas/verifyEmailCodeSignInPathSchema.ts";
import { verifyEmailCodeSignInRequestBodySchema } from "../../../../../../../modules/identity/schemas/verifyEmailCodeSignInRequestBodySchema.ts";
import { emptyQuerySchema } from "../../../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "verifyEmailCodeSignIn",
    tags: ["auth"],
    summary: "Verify the code from the email",
    description:
      "Completes the sign-in and sets the session cookie, unless the account needs MFA (`mfa_required`) or must enrol first (`mfa_enrollment_required`). A wrong code returns 422 and emits `platform.sign_in.failed`. A sign-in is bound to the browser that started it (interaction cookie); no other client can complete it. For `principalType: operator` the same operation signs in an operator on the operator address and emits the `operator_`-prefixed event types.",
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
                  type: { const: "sign-in-codes" },
                  attributes: {
                    type: "object",
                    properties: { code: { type: "string", pattern: "^[0-9]{6}$" } },
                    required: ["code"],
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
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SignInsDocument" } } },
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
      "platform.operator_session.created",
      "platform.operator_sign_in.failed",
    ],
  },
});

/** `POST /auth/sign-ins/{id}/verify-email-code`: Verify the code from the email. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "verifyEmailCodeSignIn",
      security: [],
    }),
    idempotency({ replay: "conflict" }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: signInsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, verifyEmailCodeSignInPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, verifyEmailCodeSignInHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: verifyEmailCodeSignInRequestBodySchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await verifyEmailCodeSignInHandler(context.value, {
      path: path.value,
      headers: headers.value,
      body: body.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

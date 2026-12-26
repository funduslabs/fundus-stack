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
import { enrollMfaSignInHandler } from "../../../../../../../modules/identity/services/enrollMfaSignInHandler.ts";
import { enrollMfaSignInHeadersSchema } from "../../../../../../../modules/identity/schemas/enrollMfaSignInHeadersSchema.ts";
import { enrollMfaSignInPathSchema } from "../../../../../../../modules/identity/schemas/enrollMfaSignInPathSchema.ts";
import { enrollMfaSignInRequestBodySchema } from "../../../../../../../modules/identity/schemas/enrollMfaSignInRequestBodySchema.ts";
import { enrollMfaSignInResponse200Schema } from "../../../../../../../modules/identity/schemas/enrollMfaSignInResponse200Schema.ts";
import { emptyQuerySchema } from "../../../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "enrollMfaSignIn",
    tags: ["auth"],
    summary: "Enrol an authenticator app during sign-in",
    description:
      "Only in `mfa_enrollment_required`. `meta.credential` is the `otpauth://` URI; confirm it with `verify-mfa`. Enrolling again, e.g. after a reload, replaces the pending app of the sign-in with a new secret (`platform.mfa_factor.deleted` for the old one). A sign-in is bound to the browser that started it (interaction cookie); no other client can complete it. For `principalType: operator` the same operation signs in an operator on the operator address and emits the `operator_`-prefixed event types.",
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
                  type: { const: "mfa-factors" },
                  attributes: {
                    type: "object",
                    properties: { name: { type: "string", minLength: 1, maxLength: 120 } },
                    required: ["name"],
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
                {
                  type: "object",
                  required: ["meta"],
                  properties: { meta: { $ref: "#/components/schemas/CredentialMeta" } },
                },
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
      "platform.mfa_factor.created",
      "platform.mfa_factor.deleted",
      "platform.operator_mfa_factor.created",
      "platform.operator_mfa_factor.deleted",
    ],
  },
});

/** `POST /auth/sign-ins/{id}/enroll-mfa`: Enrol an authenticator app during sign-in. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "enrollMfaSignIn",
      security: [],
    }),
    idempotency({ replay: "conflict" }),
    operationResponses({
      "200": {
        contentType: JSON_API_MEDIA_TYPE,
        schema: enrollMfaSignInResponse200Schema,
        headers: ["ETag"],
      },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, enrollMfaSignInPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, enrollMfaSignInHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: enrollMfaSignInRequestBodySchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await enrollMfaSignInHandler(context.value, {
      path: path.value,
      headers: headers.value,
      body: body.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

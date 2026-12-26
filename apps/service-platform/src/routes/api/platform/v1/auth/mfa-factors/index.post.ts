import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../../services/idempotency.ts";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { createUserMfaFactorHandler } from "../../../../../../modules/identity/services/createUserMfaFactorHandler.ts";
import { createUserMfaFactorHeadersSchema } from "../../../../../../modules/identity/schemas/createUserMfaFactorHeadersSchema.ts";
import { createUserMfaFactorResponse201Schema } from "../../../../../../modules/identity/schemas/createUserMfaFactorResponse201Schema.ts";
import { mfaFactorsCreateDocumentSchema } from "../../../../../../modules/identity/schemas/mfaFactorsCreateDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createUserMfaFactor",
    tags: ["mfa"],
    summary: "Add an authenticator app for yourself",
    description:
      "`meta.credential` is the `otpauth://` URI (shown as a QR code). The factor stays `pending` until verified; while one is pending, adding another is 409 (verify or remove it first). A blank `name` is 422. Another user's id is 404: users add apps only for themselves. If the user already has an active factor, the session must be confirmed within the last 10 minutes (403 `reauthentication_required`, see `POST /auth/sessions/current/reauthenticate`), so a hijacked session cannot add the attacker's app.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/IdempotencyKey" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/MfaFactorsCreateDocument" } },
      },
    },
    responses: {
      "201": {
        description: "Created",
        content: {
          "application/vnd.api+json": {
            schema: {
              allOf: [
                { $ref: "#/components/schemas/MfaFactorsDocument" },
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
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/ReauthenticationRequired" },
      "409": { $ref: "#/components/responses/Conflict" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }],
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "self",
    "x-fundus-events": ["platform.mfa_factor.created"],
  },
});

/** `POST /auth/mfa-factors`: Add an authenticator app for yourself. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "createUserMfaFactor",
      security: [["sessionCookie"]],
    }),
    idempotency(),
    operationResponses({
      "201": {
        contentType: JSON_API_MEDIA_TYPE,
        schema: createUserMfaFactorResponse201Schema,
        headers: ["ETag"],
      },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, createUserMfaFactorHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: mfaFactorsCreateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await createUserMfaFactorHandler(context.value, {
      headers: headers.value,
      body: body.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

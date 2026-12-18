import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedHeaders } from "../../../../../../../services/readValidatedHeaders.ts";
import { readValidatedPath } from "../../../../../../../services/readValidatedPath.ts";
import { readValidatedQuery } from "../../../../../../../services/readValidatedQuery.ts";
import { readValidatedRequestBody } from "../../../../../../../services/readValidatedRequestBody.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../../../services/idempotency.ts";
import { operationMiddleware } from "../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../services/readRequestContext.ts";
import { verifyUserMfaFactorHandler } from "../../../../../../../modules/identity/services/verifyUserMfaFactorHandler.ts";
import { verifyUserMfaFactorHeadersSchema } from "../../../../../../../modules/identity/schemas/verifyUserMfaFactorHeadersSchema.ts";
import { verifyUserMfaFactorPathSchema } from "../../../../../../../modules/identity/schemas/verifyUserMfaFactorPathSchema.ts";
import { verifyUserMfaFactorRequestBodySchema } from "../../../../../../../modules/identity/schemas/verifyUserMfaFactorRequestBodySchema.ts";
import { verifyUserMfaFactorResponse200Schema } from "../../../../../../../modules/identity/schemas/verifyUserMfaFactorResponse200Schema.ts";
import { emptyQuerySchema } from "../../../../../../../schemas/emptyQuerySchema.ts";
import { orThrowHttpError } from "../../../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "verifyUserMfaFactor",
    tags: ["mfa"],
    summary: "Activate an authenticator app with its first code",
    description:
      "Activating an authenticator app generates its recovery codes, returned once in `meta.secret`. An app that is already active is 409; a code that is not the app's current one is 422.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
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
        content: {
          "application/vnd.api+json": {
            schema: {
              allOf: [
                { $ref: "#/components/schemas/MfaFactorsDocument" },
                {
                  type: "object",
                  required: ["meta"],
                  properties: { meta: { $ref: "#/components/schemas/RecoveryCodesMeta" } },
                },
              ],
            },
          },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }],
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "self",
    "x-fundus-events": ["platform.mfa_factor.activated", "platform.recovery_codes.generated"],
  },
});

/** `POST /auth/mfa-factors/{id}/verify`: Activate an authenticator app with its first code. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "verifyUserMfaFactor",
      security: [["sessionCookie"]],
    }),
    idempotency(),
    operationResponses({
      "200": {
        contentType: jsonApiMediaType,
        schema: verifyUserMfaFactorResponse200Schema,
        headers: ["ETag"],
      },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, verifyUserMfaFactorPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, verifyUserMfaFactorHeadersSchema);
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: verifyUserMfaFactorRequestBodySchema,
    });
    return verifyUserMfaFactorHandler(orThrowHttpError(readRequestContext(event)), { path, headers, body });
  },
});

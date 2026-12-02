import {
  jsonApiMediaType,
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  readValidatedRequestBody,
} from "@funduslabs/server";
import { defineHandler, defineRouteMeta } from "nitro";
import {
  idempotency,
  operationMiddleware,
  operationResponses,
} from "../../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../../http/readRequestContext.ts";
import {
  enrollSignInMfaHandler,
  enrollSignInMfaHeadersSchema,
  enrollSignInMfaPathSchema,
  enrollSignInMfaRequestBodySchema,
  enrollSignInMfaResponse200Schema,
} from "../../../../../../../modules/identity/index.ts";
import { emptyQuerySchema } from "../../../../../../../shared/schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "enrollSignInMfa",
    tags: ["auth"],
    summary: "Enrol an authenticator app during sign-in",
    description:
      "Only in `mfa_enrollment_required`. `meta.secret` is the `otpauth://` URI; confirm it with `verify-mfa`. Enrolling again, e.g. after a reload, replaces the pending app of the sign-in with a new secret (`mfa_factor.deleted` for the old one). A sign-in is bound to the browser that started it (interaction cookie); no other client can complete it. For `principalType: operator` the same operation signs in an operator on the base host and emits the `operator_`-prefixed event types.",
    servers: [
      { url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } },
      {
        url: "https://{baseHost}",
        description:
          "Base host (`platform.baseUrl` in `single` mode, `platform.baseDomain` in `multi`): no tenant; operators sign in and work here. In `single` mode it is also the tenant host.",
        variables: { baseHost: { default: "example.com" } },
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
                  properties: { meta: { $ref: "#/components/schemas/SecretMeta" } },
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
    "x-fundus-permission": "public",
    "x-fundus-events": [
      "mfa_factor.created",
      "mfa_factor.deleted",
      "operator_mfa_factor.created",
      "operator_mfa_factor.deleted",
    ],
  },
});

/** `POST /auth/sign-ins/{id}/enroll-mfa`: Enrol an authenticator app during sign-in. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "enrollSignInMfa",
      servers: ["tenantHost", "baseHost"],
      security: [],
    }),
    idempotency({ replay: "conflict" }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: enrollSignInMfaResponse200Schema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, enrollSignInMfaPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, enrollSignInMfaHeadersSchema);
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: enrollSignInMfaRequestBodySchema,
    });
    return enrollSignInMfaHandler(readRequestContext(event), { path, headers, body });
  },
});

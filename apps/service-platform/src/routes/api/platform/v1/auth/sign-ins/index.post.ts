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
import { createSignInHandler } from "../../../../../../modules/identity/services/createSignInHandler.ts";
import { createSignInHeadersSchema } from "../../../../../../modules/identity/schemas/createSignInHeadersSchema.ts";
import { signInsCreateDocumentSchema } from "../../../../../../modules/identity/schemas/signInsCreateDocumentSchema.ts";
import { createSignInResponse201Schema } from "../../../../../../modules/identity/schemas/createSignInResponse201Schema.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createSignIn",
    tags: ["auth"],
    summary: "Start a sign-in: send a one-time code by email, or start a single sign-on",
    description:
      "With `method: email_code` (the default) sends a 6-digit code, valid for 10 minutes, to the address. Always returns 201 with `status: code_sent`, whether or not the address can sign in, so accounts cannot be enumerated. Where the organization enforces single sign-on with its identity providers, only break-glass users get a code; for operators, only addresses in `platform.operators`. Rate-limited per address and per client. A sign-in is bound to the browser that started it (interaction cookie); no other client can complete it. For `principalType: operator` the same operation signs in an operator on the operator address and emits the `operator_`-prefixed event types.\n\nWith `method: sso` and `identityProviderId` (an active provider of the organization, `404` otherwise; see `GET /auth/sign-in-methods`) it starts a single sign-on on the address of an organization: the sign-in is `sso_pending` for 10 minutes, bound to this browser by the interaction cookie, and `meta.redirectUri` is the authorization request at the provider (authorization code flow with `state`, `nonce` and PKCE S256) that the browser is sent to. The provider sends the browser back to `GET /auth/sso/callback`. `returnTo` is where the browser goes afterwards: a path of this origin other than the sign-in screen (`422` otherwise). A provider whose discovery document cannot be fetched or names another issuer is `502` `oauth_discovery_failed`.",
    servers: [
      { url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } },
      {
        url: "https://{operatorHost}",
        description:
          "Operator address (`platform.operatorAddress`): no tenant; operators sign in and work here.",
        variables: { operatorHost: { default: "example.com" } },
      },
    ],
    parameters: [{ $ref: "#/components/parameters/IdempotencyKey" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SignInsCreateDocument" } },
      },
    },
    responses: {
      "201": {
        description: "Created; a single sign-on names the authorization request in `meta.redirectUri`.",
        content: {
          "application/vnd.api+json": {
            schema: {
              allOf: [
                { $ref: "#/components/schemas/SignInsDocument" },
                {
                  type: "object",
                  properties: {
                    meta: {
                      type: "object",
                      required: ["redirectUri"],
                      properties: { redirectUri: { type: "string", format: "uri" } },
                    },
                  },
                },
              ],
            },
          },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
      "502": {
        description:
          "The discovery document of the identity provider cannot be fetched or used (`code`: `oauth_discovery_failed`).",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ErrorDocument" } } },
      },
    },
    security: [],
    "x-fundus-events": [],
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "public",
  },
});

/** `POST /auth/sign-ins`: Start a sign-in: send a one-time code by email, or start a single sign-on. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "createSignIn",
      security: [],
    }),
    idempotency(),
    operationResponses({
      "201": { contentType: JSON_API_MEDIA_TYPE, schema: createSignInResponse201Schema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, createSignInHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: signInsCreateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await createSignInHandler(context.value, { headers: headers.value, body: body.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

import {
  JSON_API_MEDIA_TYPE,
  readValidatedPath,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../services/readRequestContext.ts";
import { authorizationDecisionsCreateDocumentSchema } from "../../../../../../../modules/identity/schemas/authorizationDecisionsCreateDocumentSchema.ts";
import { decideAuthorizationHandler } from "../../../../../../../modules/identity/services/decideAuthorizationHandler.ts";
import { decideAuthorizationPathSchema } from "../../../../../../../modules/identity/schemas/decideAuthorizationPathSchema.ts";
import { decideAuthorizationResponse200Schema } from "../../../../../../../modules/identity/schemas/decideAuthorizationResponse200Schema.ts";
import { emptyQuerySchema } from "../../../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "decideAuthorization",
    tags: ["auth"],
    summary: "Approve or deny a pending authorization",
    description:
      "Records the user's decision on a pending authorization of their own browser session (404 otherwise, like `GET`). Approving remembers the consent per user, application and product (`resource`), and per user and application for sign-in (`openid`) with the claims, emits `platform.authorized_application.created` for the first consent of the user to the application or `platform.authorized_application.updated` when it grows, and issues the authorization code. The application must still be active and, with `resource`, the product must still be enabled and `<slug>.use` must still hold; otherwise the redirect carries `error=unauthorized_client` or `error=access_denied`. A decided authorization is 409 `conflict`. Browser session only.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": {
          schema: { $ref: "#/components/schemas/AuthorizationDecisionsCreateDocument" },
        },
      },
    },
    responses: {
      "200": {
        description:
          "Decided. `meta.redirectUri` is where the consent screen sends the browser: the application's `redirect_uri` with `code`, `state` and `iss` after an approval, or with `error=access_denied`, `state` and `iss` after a denial.",
        content: {
          "application/vnd.api+json": {
            schema: {
              allOf: [
                { $ref: "#/components/schemas/AuthorizationsDocument" },
                {
                  type: "object",
                  required: ["meta"],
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
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }],
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "self",
    "x-fundus-events": ["platform.authorized_application.created", "platform.authorized_application.updated"],
  },
});

/** `POST /auth/authorizations/{id}/decide`: Approve or deny a pending authorization. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "decideAuthorization",
      security: [["sessionCookie"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: decideAuthorizationResponse200Schema },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, decideAuthorizationPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: authorizationDecisionsCreateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await decideAuthorizationHandler(context.value, { path: path.value, body: body.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

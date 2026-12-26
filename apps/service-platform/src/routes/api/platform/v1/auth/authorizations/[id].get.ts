import {
  JSON_API_MEDIA_TYPE,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { authorizationsDocumentSchema } from "../../../../../../modules/identity/schemas/authorizationsDocumentSchema.ts";
import { getAuthorizationHandler } from "../../../../../../modules/identity/services/getAuthorizationHandler.ts";
import { getAuthorizationPathSchema } from "../../../../../../modules/identity/schemas/getAuthorizationPathSchema.ts";
import { getAuthorizationQuerySchema } from "../../../../../../modules/identity/schemas/getAuthorizationQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getAuthorization",
    tags: ["auth"],
    summary: "Get a pending authorization for the consent screen",
    description:
      "The consent screen (`/consent?authorization=<id>`) reads what `/auth/oauth/authorize` asks the user to agree to: the application with its name and redirect URI, the product of `resource` and the identity claims. An authorization belongs to the browser session that started it; any other session, an expired authorization (after `durations.authorizationRequest`, 10 minutes) or an unknown id is 404. Browser session only.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { name: "fields[authorizations]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/AuthorizationsDocument" } },
        },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }],
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "self",
  },
});

/** `GET /auth/authorizations/{id}`: Get a pending authorization for the consent screen. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getAuthorization",
      security: [["sessionCookie"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: authorizationsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, getAuthorizationPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: getAuthorizationQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const result = await getAuthorizationHandler(context.value, { path: path.value, query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

import {
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../../services/readRequestContext.ts";
import { revokeUserSessionHandler } from "../../../../../../../../modules/identity/services/revokeUserSessionHandler.ts";
import { revokeUserSessionHeadersSchema } from "../../../../../../../../modules/identity/schemas/revokeUserSessionHeadersSchema.ts";
import { revokeUserSessionPathSchema } from "../../../../../../../../modules/identity/schemas/revokeUserSessionPathSchema.ts";
import { emptyQuerySchema } from "../../../../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "revokeUserSession",
    tags: ["users"],
    summary: "Revoke one session",
    description:
      "Revokes the session at once; the browser is signed out at its next request. Revoking your own current session is the same as `DELETE /auth/sessions/current`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { name: "sessionId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
      { $ref: "#/components/parameters/IfMatchWhenSent" },
    ],
    responses: {
      "204": { $ref: "#/components/responses/NoContent" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-ends-access": true,
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "user#manage_credentials",
    "x-fundus-events": ["platform.session.revoked"],
  },
});

/** `DELETE /organization/users/{id}/sessions/{sessionId}`: Revoke one session. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "revokeUserSession",
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, revokeUserSessionPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, revokeUserSessionHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const result = await revokeUserSessionHandler(context.value, {
      path: path.value,
      headers: headers.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

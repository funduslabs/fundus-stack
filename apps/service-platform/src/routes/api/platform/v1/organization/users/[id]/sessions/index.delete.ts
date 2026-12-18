import { readValidatedPath, readValidatedQuery, toHttpError } from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../../services/readRequestContext.ts";
import { revokeUserSessionsHandler } from "../../../../../../../../modules/identity/services/revokeUserSessionsHandler.ts";
import { revokeUserSessionsPathSchema } from "../../../../../../../../modules/identity/schemas/revokeUserSessionsPathSchema.ts";
import { emptyQuerySchema } from "../../../../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "revokeUserSessions",
    tags: ["users"],
    summary: "Revoke all of a user's sessions",
    description:
      'Signs the user out everywhere without deactivating them; the caller\'s own current session is kept, so this is also "sign out other devices". Tokens and consents stay; revoke them under `tokens` and `applications`. Emits one `platform.session.revoked` per session.',
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }],
    responses: {
      "204": { $ref: "#/components/responses/NoContent" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "user#manage_credentials",
    "x-fundus-events": ["platform.session.revoked"],
  },
});

/** `DELETE /organization/users/{id}/sessions`: Revoke all of a user's sessions. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "revokeUserSessions",
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, revokeUserSessionsPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await revokeUserSessionsHandler(context.value, { path: path.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

import { readValidatedPath, readValidatedQuery, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../../services/readRequestContext.ts";
import { deleteUserSessionsHandler } from "../../../../../../../../modules/identity/services/deleteUserSessionsHandler.ts";
import { deleteUserSessionsPathSchema } from "../../../../../../../../modules/identity/schemas/deleteUserSessionsPathSchema.ts";
import { emptyQuerySchema } from "../../../../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "deleteUserSessions",
    tags: ["users"],
    summary: "Revoke all of a user's sessions",
    description:
      'Signs the user out everywhere without deactivating them; the caller\'s own current session is kept, so this is also "sign out other devices". Tokens and consents stay; revoke them under `tokens` and `applications`. Emits one `platform.session.revoked` per session.',
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ name: "userId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } }],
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

/** `DELETE /organization/users/{userId}/sessions`: Revoke all of a user's sessions. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "deleteUserSessions",
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, deleteUserSessionsPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await deleteUserSessionsHandler(context.value, { path: path.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

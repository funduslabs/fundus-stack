import { readValidatedPath, readValidatedQuery } from "../../../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../../../http/readRequestContext.ts";
import {
  revokeUserSessionsHandler,
  revokeUserSessionsPathSchema,
} from "../../../../../../../../modules/identity/index.ts";
import { emptyQuerySchema } from "../../../../../../../../shared/schemas/emptyQuerySchema.ts";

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
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, revokeUserSessionsPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    return revokeUserSessionsHandler(readRequestContext(event), { path });
  },
});

import { readValidatedQuery } from "../../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../../http/readRequestContext.ts";
import { deleteCurrentSessionHandler } from "../../../../../../../modules/identity/index.ts";
import { emptyQuerySchema } from "../../../../../../../shared/schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "deleteCurrentSession",
    tags: ["auth"],
    summary: "Sign out",
    servers: [
      { url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } },
      {
        url: "https://{operatorHost}",
        description:
          "Operator address (`platform.operatorAddress`): no tenant; operators sign in and work here.",
        variables: { operatorHost: { default: "example.com" } },
      },
    ],
    responses: {
      "204": { $ref: "#/components/responses/NoContent" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { operatorSession: [] }],
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "self",
    "x-fundus-events": ["platform.session.revoked", "platform.operator_session.revoked"],
  },
});

/** `DELETE /auth/sessions/current`: Sign out. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "deleteCurrentSession",
      servers: ["tenantHost", "operatorHost"],
      security: [["sessionCookie"], ["operatorSession"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    return deleteCurrentSessionHandler(readRequestContext(event));
  },
});

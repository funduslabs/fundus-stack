import { readValidatedQuery } from "@funduslabs/server";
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
        url: "https://{baseHost}",
        description:
          "Base host (`platform.baseUrl` in `single` mode, `platform.baseDomain` in `multi`): no tenant; operators sign in and work here. In `single` mode it is also the tenant host.",
        variables: { baseHost: { default: "example.com" } },
      },
    ],
    responses: {
      "204": { $ref: "#/components/responses/NoContent" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { operatorSession: [] }],
    "x-fundus-permission": "self",
    "x-fundus-events": ["session.revoked", "operator_session.revoked"],
  },
});

/** `DELETE /auth/sessions/current`: Sign out. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "deleteCurrentSession",
      servers: ["tenantHost", "baseHost"],
      security: [["sessionCookie"], ["operatorSession"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    return deleteCurrentSessionHandler(readRequestContext(event));
  },
});

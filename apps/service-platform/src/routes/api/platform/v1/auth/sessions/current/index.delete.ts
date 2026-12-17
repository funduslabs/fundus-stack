import { readValidatedHeaders, readValidatedQuery } from "../../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../http/middlewares/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../http/middlewares/operationResponses.ts";
import { readRequestContext } from "../../../../../../../http/readRequestContext.ts";
import { deleteCurrentSessionHandler } from "../../../../../../../modules/identity/handlers/deleteCurrentSessionHandler.ts";
import { deleteCurrentSessionHeadersSchema } from "../../../../../../../modules/identity/schemas/deleteCurrentSessionHeadersSchema.ts";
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
    parameters: [{ $ref: "#/components/parameters/IfMatchWhenSent" }],
    responses: {
      "204": { $ref: "#/components/responses/NoContent" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { operatorSession: [] }],
    "x-fundus-ends-access": true,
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
      security: [["sessionCookie"], ["operatorSession"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, deleteCurrentSessionHeadersSchema);
    return deleteCurrentSessionHandler(readRequestContext(event), { headers });
  },
});

import { readValidatedHeaders, readValidatedQuery, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../services/readRequestContext.ts";
import { deleteCurrentSessionHandler } from "../../../../../../../modules/identity/services/deleteCurrentSessionHandler.ts";
import { deleteCurrentSessionHeadersSchema } from "../../../../../../../modules/identity/schemas/deleteCurrentSessionHeadersSchema.ts";
import { emptyQuerySchema } from "../../../../../../../schemas/emptyQuerySchema.ts";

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
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, deleteCurrentSessionHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const result = await deleteCurrentSessionHandler(context.value, { headers: headers.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

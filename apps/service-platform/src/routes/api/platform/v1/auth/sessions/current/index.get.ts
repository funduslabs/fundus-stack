import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedQuery } from "../../../../../../../services/readValidatedQuery.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../services/readRequestContext.ts";
import { getCurrentSessionHandler } from "../../../../../../../modules/identity/services/getCurrentSessionHandler.ts";
import { getCurrentSessionQuerySchema } from "../../../../../../../modules/identity/schemas/getCurrentSessionQuerySchema.ts";
import { sessionsDocumentSchema } from "../../../../../../../modules/identity/schemas/sessionsDocumentSchema.ts";
import { orThrowHttpError } from "../../../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getCurrentSession",
    tags: ["auth"],
    summary: "Get the current session",
    servers: [
      { url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } },
      {
        url: "https://{operatorHost}",
        description:
          "Operator address (`platform.operatorAddress`): no tenant; operators sign in and work here.",
        variables: { operatorHost: { default: "example.com" } },
      },
    ],
    parameters: [{ name: "fields[sessions]", in: "query", schema: { type: "string" } }],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SessionsDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { operatorSession: [] }],
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "self",
  },
});

/** `GET /auth/sessions/current`: Get the current session. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getCurrentSession",
      security: [["sessionCookie"], ["operatorSession"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: sessionsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const query = await readValidatedQuery(event, { schema: getCurrentSessionQuerySchema });
    return getCurrentSessionHandler(orThrowHttpError(readRequestContext(event)), { query });
  },
});

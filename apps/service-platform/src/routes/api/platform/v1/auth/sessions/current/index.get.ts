import { JSON_API_MEDIA_TYPE, readValidatedQuery, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../services/readRequestContext.ts";
import { getCurrentSessionHandler } from "../../../../../../../modules/identity/services/getCurrentSessionHandler.ts";
import { getCurrentSessionQuerySchema } from "../../../../../../../modules/identity/schemas/getCurrentSessionQuerySchema.ts";
import { sessionsDocumentSchema } from "../../../../../../../modules/identity/schemas/sessionsDocumentSchema.ts";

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
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: sessionsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: getCurrentSessionQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await getCurrentSessionHandler(context.value, { query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

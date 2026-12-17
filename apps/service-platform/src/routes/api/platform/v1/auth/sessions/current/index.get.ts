import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedQuery } from "../../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../../http/readRequestContext.ts";
import {
  getCurrentSessionHandler,
  getCurrentSessionQuerySchema,
  sessionsDocumentSchema,
} from "../../../../../../../modules/identity/index.ts";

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
      servers: ["tenantHost", "operatorHost"],
      security: [["sessionCookie"], ["operatorSession"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: sessionsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const query = await readValidatedQuery(event, { schema: getCurrentSessionQuerySchema });
    return getCurrentSessionHandler(readRequestContext(event), { query });
  },
});

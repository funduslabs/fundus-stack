import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath, readValidatedQuery } from "../../../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../../../http/readRequestContext.ts";
import {
  sessionsDocumentSchema,
  getUserSessionHandler,
  getUserSessionPathSchema,
  getUserSessionQuerySchema,
} from "../../../../../../../../modules/identity/index.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getUserSession",
    tags: ["users"],
    summary: "Get one of a user's active sessions",
    description:
      "Users read their own (`current: true` marks the caller's); admins read anyone's. Anyone else is 403; an unknown user, a session of someone else and one that ended are 404.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { name: "sessionId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
      { name: "fields[sessions]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/SessionsDocument" } },
        },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "user#view_credentials",
  },
});

/** `GET /organization/users/{id}/sessions/{sessionId}`: Get one of a user's active sessions. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getUserSession",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: sessionsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, getUserSessionPathSchema);
    const query = await readValidatedQuery(event, { schema: getUserSessionQuerySchema });
    return getUserSessionHandler(readRequestContext(event), { path, query });
  },
});

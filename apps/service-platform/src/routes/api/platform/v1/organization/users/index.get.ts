import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedQuery } from "../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import {
  listUsersHandler,
  listUsersQuerySchema,
  usersListDocumentSchema,
} from "../../../../../../modules/directory/index.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listUsers",
    tags: ["users"],
    summary: "List users",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      {
        name: "filter[id]",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated values match any.",
      },
      {
        name: "filter[status]",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated values match any.",
      },
      {
        name: "filter[email]",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated values match any.",
      },
      { name: "filter[search]", in: "query", schema: { type: "string", minLength: 2 } },
      {
        name: "sort",
        in: "query",
        schema: { type: "string" },
        description:
          "Comma-separated, `-` for descending. Fields: `displayName`, `email`, `createdAt`, `lastSignInAt`.",
      },
      {
        name: "filter[externalId]",
        in: "query",
        schema: { type: "string" },
        description:
          "Exact match, comma-separated values match any. How a provisioning connector (SCIM) finds the user of an identity-provider record.",
      },
      {
        name: "filter[managedBy]",
        in: "query",
        schema: { type: "string" },
        description: "Connector ids, comma-separated; `null` for users managed in the platform.",
      },
      {
        name: "filter[role]",
        in: "query",
        schema: { type: "string" },
        description: "Users a role is assigned to directly (comma-separated role ids).",
      },
      {
        name: "include",
        in: "query",
        schema: { type: "string" },
        description: "Relationships: `teams`, `roles`, `permissions`.",
      },
      { name: "fields[users]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/UsersListDocument" } },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-permission": "platform.view_directory",
  },
});

/** `GET /organization/users`: List users. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listUsers",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({ "200": { contentType: jsonApiMediaType, schema: usersListDocumentSchema } }),
  ],
  handler: async (event) => {
    const query = await readValidatedQuery(event, { schema: listUsersQuerySchema });
    return listUsersHandler(readRequestContext(event), { query });
  },
});

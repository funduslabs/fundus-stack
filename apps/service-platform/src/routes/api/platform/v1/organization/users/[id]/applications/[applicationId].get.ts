import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath, readValidatedQuery } from "../../../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../../../http/readRequestContext.ts";
import {
  authorizedApplicationsDocumentSchema,
  getUserApplicationHandler,
  getUserApplicationPathSchema,
  getUserApplicationQuerySchema,
} from "../../../../../../../../modules/oauth/index.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getUserApplication",
    tags: ["users"],
    summary: "Get an application a user has authorised",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { name: "applicationId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
      {
        name: "include",
        in: "query",
        schema: { type: "string" },
        description: "Relationships: `application`, `products`.",
      },
      { name: "fields[authorized-applications]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
        content: {
          "application/vnd.api+json": {
            schema: { $ref: "#/components/schemas/AuthorizedApplicationsDocument" },
          },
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

/** `GET /organization/users/{id}/applications/{applicationId}`: Get an application a user has authorised. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getUserApplication",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({
      "200": {
        contentType: jsonApiMediaType,
        schema: authorizedApplicationsDocumentSchema,
        headers: ["ETag"],
      },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, getUserApplicationPathSchema);
    const query = await readValidatedQuery(event, { schema: getUserApplicationQuerySchema });
    return getUserApplicationHandler(readRequestContext(event), { path, query });
  },
});

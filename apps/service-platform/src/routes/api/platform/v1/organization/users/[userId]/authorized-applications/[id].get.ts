import {
  JSON_API_MEDIA_TYPE,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../../services/readRequestContext.ts";
import { authorizedApplicationsDocumentSchema } from "../../../../../../../../modules/identity/schemas/authorizedApplicationsDocumentSchema.ts";
import { getUserApplicationHandler } from "../../../../../../../../modules/identity/services/getUserApplicationHandler.ts";
import { getUserApplicationPathSchema } from "../../../../../../../../modules/identity/schemas/getUserApplicationPathSchema.ts";
import { getUserApplicationQuerySchema } from "../../../../../../../../modules/identity/schemas/getUserApplicationQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getUserApplication",
    tags: ["users"],
    summary: "Get an application a user has authorised",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { name: "userId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
      { $ref: "#/components/parameters/Id" },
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

/** `GET /organization/users/{userId}/authorized-applications/{id}`: Get an application a user has authorised. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getUserApplication",
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({
      "200": {
        contentType: JSON_API_MEDIA_TYPE,
        schema: authorizedApplicationsDocumentSchema,
        headers: ["ETag"],
      },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, getUserApplicationPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: getUserApplicationQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await getUserApplicationHandler(context.value, { path: path.value, query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

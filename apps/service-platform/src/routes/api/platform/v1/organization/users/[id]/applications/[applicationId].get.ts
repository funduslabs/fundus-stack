import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath } from "../../../../../../../../services/readValidatedPath.ts";
import { readValidatedQuery } from "../../../../../../../../services/readValidatedQuery.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../../services/readRequestContext.ts";
import { authorizedApplicationsDocumentSchema } from "../../../../../../../../modules/identity/schemas/authorizedApplicationsDocumentSchema.ts";
import { getUserApplicationHandler } from "../../../../../../../../modules/identity/services/getUserApplicationHandler.ts";
import { getUserApplicationPathSchema } from "../../../../../../../../modules/identity/schemas/getUserApplicationPathSchema.ts";
import { getUserApplicationQuerySchema } from "../../../../../../../../modules/identity/schemas/getUserApplicationQuerySchema.ts";
import { orThrowHttpError } from "../../../../../../../../services/orThrowHttpError.ts";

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
    return getUserApplicationHandler(orThrowHttpError(readRequestContext(event)), { path, query });
  },
});

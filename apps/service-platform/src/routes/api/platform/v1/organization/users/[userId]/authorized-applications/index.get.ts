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
import { authorizedApplicationsListDocumentSchema } from "../../../../../../../../modules/identity/schemas/authorizedApplicationsListDocumentSchema.ts";
import { listUserApplicationsHandler } from "../../../../../../../../modules/identity/services/listUserApplicationsHandler.ts";
import { listUserApplicationsPathSchema } from "../../../../../../../../modules/identity/schemas/listUserApplicationsPathSchema.ts";
import { listUserApplicationsQuerySchema } from "../../../../../../../../modules/identity/schemas/listUserApplicationsQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listUserApplications",
    tags: ["users"],
    summary: "List the applications a user has authorised",
    description:
      "One entry per application (OAuth client) the user has authorised, with what it may access: each product the user agreed it may act in, since when and when it was last used. To list yours, pass your own id. Another user's need `platform.manage_users` (403); an unknown user is 404.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { name: "userId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      {
        name: "filter[application]",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated values match any.",
      },
      {
        name: "filter[product]",
        in: "query",
        schema: { type: "string" },
        description: "Product slug; comma-separated values match any.",
      },
      {
        name: "sort",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated, `-` for descending. Fields: `name`, `authorizedAt`, `lastUsedAt`.",
      },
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
        content: {
          "application/vnd.api+json": {
            schema: { $ref: "#/components/schemas/AuthorizedApplicationsListDocument" },
          },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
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

/** `GET /organization/users/{userId}/authorized-applications`: List the applications a user has authorised. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listUserApplications",
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: authorizedApplicationsListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, listUserApplicationsPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: listUserApplicationsQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await listUserApplicationsHandler(context.value, { path: path.value, query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

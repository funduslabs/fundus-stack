import { JSON_API_MEDIA_TYPE, readValidatedQuery, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { delegationsListDocumentSchema } from "../../../../../../modules/identity/schemas/delegationsListDocumentSchema.ts";
import { listDelegationsHandler } from "../../../../../../modules/identity/services/listDelegationsHandler.ts";
import { listDelegationsQuerySchema } from "../../../../../../modules/identity/schemas/listDelegationsQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listDelegations",
    tags: ["delegations"],
    summary: "List the services that may act for you",
    description:
      "Your own delegations that have not expired, oldest first. A delegation ends when you revoke it, when it expires, when you are deactivated or deleted, and when the organization disables the product of its service.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      { name: "fields[delegations]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/DelegationsListDocument" } },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }],
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "self",
  },
});

/** `GET /auth/delegations`: List the services that may act for you. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listDelegations",
      security: [["sessionCookie"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: delegationsListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: listDelegationsQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await listDelegationsHandler(context.value, { query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

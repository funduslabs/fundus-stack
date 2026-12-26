import {
  JSON_API_MEDIA_TYPE,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { delegationsDocumentSchema } from "../../../../../../modules/identity/schemas/delegationsDocumentSchema.ts";
import { getDelegationHandler } from "../../../../../../modules/identity/services/getDelegationHandler.ts";
import { getDelegationPathSchema } from "../../../../../../modules/identity/schemas/getDelegationPathSchema.ts";
import { getDelegationQuerySchema } from "../../../../../../modules/identity/schemas/getDelegationQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getDelegation",
    tags: ["delegations"],
    summary: "Get a service that may act for you",
    description: "One of your own delegations; another user's is 404.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { name: "fields[delegations]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/DelegationsDocument" } },
        },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }],
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "self",
  },
});

/** `GET /auth/delegations/{id}`: Get a service that may act for you. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getDelegation",
      security: [["sessionCookie"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: delegationsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, getDelegationPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: getDelegationQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await getDelegationHandler(context.value, { path: path.value, query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

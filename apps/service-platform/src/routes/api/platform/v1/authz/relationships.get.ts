import { readValidatedHeaders, readValidatedQuery } from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../http/readRequestContext.ts";
import {
  listRelationshipsHandler,
  listRelationshipsHeadersSchema,
  listRelationshipsQuerySchema,
  relationshipsListSchema,
} from "../../../../../modules/access/index.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listRelationships",
    tags: ["authz"],
    summary: "List relationships",
    description:
      "Plain JSON. For debugging and reconciling a product's relationships with its data. A product principal reads its own namespace; `platform.view_access` reads every namespace of the tenant, including the platform's base schema.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/RelationshipResourceType" },
      { $ref: "#/components/parameters/RelationshipResourceId" },
      { $ref: "#/components/parameters/RelationshipRelation" },
      { $ref: "#/components/parameters/RelationshipSubject" },
      { $ref: "#/components/parameters/AuthzPageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/Consistency" },
    ],
    responses: {
      "200": {
        description: "OK",
        content: { "application/json": { schema: { $ref: "#/components/schemas/RelationshipsList" } } },
      },
      "400": { $ref: "#/components/responses/AuthzBadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/AuthzForbidden" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-permission": "product principal, own namespace; or platform.view_access",
  },
});

/** `GET /authz/relationships`: List relationships. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listRelationships",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
      errorFormat: { kind: "jsonApi", contentType: "application/json" },
    }),
    operationResponses({ "200": { contentType: "application/json", schema: relationshipsListSchema } }),
  ],
  handler: async (event) => {
    const query = await readValidatedQuery(event, { schema: listRelationshipsQuerySchema });
    const headers = readValidatedHeaders(event, listRelationshipsHeadersSchema);
    return listRelationshipsHandler(readRequestContext(event), { query, headers });
  },
});

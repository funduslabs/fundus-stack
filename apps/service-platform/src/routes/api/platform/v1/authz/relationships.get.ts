import { jsonApiMediaType, readValidatedHeaders, readValidatedQuery } from "@funduslabs/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../http/readRequestContext.ts";
import {
  listRelationshipsHandler,
  listRelationshipsHeadersSchema,
  listRelationshipsQuerySchema,
  relationshipsListDocumentSchema,
} from "../../../../../modules/access/index.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listRelationships",
    tags: ["authz"],
    summary: "List relationships",
    description:
      "For debugging and reconciling a product's relationships with its data. A product principal reads its own namespace; `platform.view_access` reads every namespace of the tenant, including the platform's base schema.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/RelationshipResourceType" },
      { $ref: "#/components/parameters/RelationshipResourceId" },
      { $ref: "#/components/parameters/RelationshipRelation" },
      { $ref: "#/components/parameters/RelationshipSubject" },
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      { name: "fields[relationships]", in: "query", schema: { type: "string" } },
      { $ref: "#/components/parameters/Consistency" },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/RelationshipsListDocument" } },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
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
    }),
    operationResponses({ "200": { contentType: jsonApiMediaType, schema: relationshipsListDocumentSchema } }),
  ],
  handler: async (event) => {
    const query = await readValidatedQuery(event, { schema: listRelationshipsQuerySchema });
    const headers = readValidatedHeaders(event, listRelationshipsHeadersSchema);
    return listRelationshipsHandler(readRequestContext(event), { query, headers });
  },
});

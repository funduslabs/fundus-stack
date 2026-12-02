import { readValidatedQuery } from "@funduslabs/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../http/readRequestContext.ts";
import {
  deleteRelationshipsHandler,
  deleteRelationshipsQuerySchema,
} from "../../../../../modules/access/index.ts";

defineRouteMeta({
  openAPI: {
    operationId: "deleteRelationships",
    tags: ["authz"],
    summary: "Delete the relationships matching a filter",
    description:
      "Plain JSON errors. Deletes every relationship in the product's namespace that matches all given filters, e.g. all relationships of a deleted resource. `filter[resourceType]` is required so a call never empties a namespace by accident.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/RelationshipResourceTypeRequired" },
      { $ref: "#/components/parameters/RelationshipResourceId" },
      { $ref: "#/components/parameters/RelationshipRelation" },
      { $ref: "#/components/parameters/RelationshipSubject" },
    ],
    responses: {
      "204": { $ref: "#/components/responses/RelationshipsWritten" },
      "400": { $ref: "#/components/responses/AuthzBadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/AuthzForbidden" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-events": [],
    "x-fundus-permission": "product principal; own namespace and tenant only",
  },
});

/** `DELETE /authz/relationships`: Delete the relationships matching a filter. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "deleteRelationships",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
      errorFormat: { kind: "jsonApi", contentType: "application/json" },
    }),
    operationResponses({ "204": { headers: ["Fundus-ZedToken"] } }),
  ],
  handler: async (event) => {
    const query = await readValidatedQuery(event, { schema: deleteRelationshipsQuerySchema });
    return deleteRelationshipsHandler(readRequestContext(event), { query });
  },
});

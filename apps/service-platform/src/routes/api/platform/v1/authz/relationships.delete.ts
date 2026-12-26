import { readValidatedQuery, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { deleteRelationshipsHandler } from "../../../../../modules/access/services/deleteRelationshipsHandler.ts";
import { deleteRelationshipsQuerySchema } from "../../../../../modules/access/schemas/deleteRelationshipsQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "deleteRelationships",
    tags: ["authz"],
    summary: "Delete the relationships matching a filter",
    description:
      "Deletes every relationship in the service's namespace that matches all given filters, e.g. all relationships of a deleted resource. It needs `platform.write_relationships`, which only the service accounts of services hold. `filter[resourceType]` is required so a call never empties a namespace by accident.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/RelationshipResourceTypeRequired" },
      { $ref: "#/components/parameters/RelationshipResourceId" },
      { $ref: "#/components/parameters/RelationshipRelation" },
      { $ref: "#/components/parameters/RelationshipSubject" },
    ],
    responses: {
      "204": { $ref: "#/components/responses/RelationshipsWritten" },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/AuthzForbidden" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-events": [],
    "x-fundus-permission": "platform.write_relationships",
  },
});

/** `DELETE /authz/relationships`: Delete the relationships matching a filter. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "deleteRelationships",
      security: [["productJwt"]],
    }),
    operationResponses({ "204": { headers: ["Fundus-ZedToken"] } }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: deleteRelationshipsQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await deleteRelationshipsHandler(context.value, { query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

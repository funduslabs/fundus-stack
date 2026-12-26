import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { listRelationshipsHandler } from "../../../../../modules/access/services/listRelationshipsHandler.ts";
import { listRelationshipsHeadersSchema } from "../../../../../modules/access/schemas/listRelationshipsHeadersSchema.ts";
import { listRelationshipsQuerySchema } from "../../../../../modules/access/schemas/listRelationshipsQuerySchema.ts";
import { relationshipsListDocumentSchema } from "../../../../../modules/access/schemas/relationshipsListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listRelationships",
    tags: ["authz"],
    summary: "List relationships",
    description:
      "For debugging and reconciling a product's relationships with its data. It needs `platform.read_relationships`, which holders of `platform.view_access` and the service accounts of services have. With `platform.view_access` it lists every namespace of the tenant, including the platform's base schema; a service lists only its own namespace.",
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
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.read_relationships",
  },
});

/** `GET /authz/relationships`: List relationships. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listRelationships",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: relationshipsListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: listRelationshipsQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, listRelationshipsHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const result = await listRelationshipsHandler(context.value, {
      query: query.value,
      headers: headers.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

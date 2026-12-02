import { readValidatedHeaders, readValidatedQuery, readValidatedRequestBody } from "@funduslabs/server";
import { defineHandler, defineRouteMeta } from "nitro";
import {
  idempotency,
  operationMiddleware,
  operationResponses,
} from "../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../http/readRequestContext.ts";
import {
  relationshipsPatchSchema,
  updateRelationshipsHandler,
  updateRelationshipsHeadersSchema,
} from "../../../../../modules/access/index.ts";
import { emptyQuerySchema } from "../../../../../shared/schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "updateRelationships",
    tags: ["authz"],
    summary: "Change relationships in the product's namespace",
    description:
      "Plain JSON. Applies 1 to 1000 updates atomically: all or none. `touch` writes a relationship whether or not it exists; `create` fails the whole batch with `409` if one exists; `delete` removes one exact relationship and is a no-op if it is missing. Platform relationships change only through resource endpoints. Writes belong in the same outbox as the data change. Store the returned ZedToken with the resource.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/IdempotencyKey" }],
    requestBody: {
      required: true,
      content: { "application/json": { schema: { $ref: "#/components/schemas/RelationshipsPatch" } } },
    },
    responses: {
      "204": { $ref: "#/components/responses/RelationshipsWritten" },
      "400": { $ref: "#/components/responses/AuthzBadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/AuthzForbidden" },
      "409": { $ref: "#/components/responses/AuthzConflict" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-events": [],
    "x-fundus-permission": "product principal; own namespace and tenant only",
  },
});

/** `PATCH /authz/relationships`: Change relationships in the product's namespace. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "updateRelationships",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
      errorFormat: { kind: "jsonApi", contentType: "application/json" },
    }),
    idempotency(),
    operationResponses({ "204": { headers: ["Fundus-ZedToken"] } }),
  ],
  handler: async (event) => {
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, updateRelationshipsHeadersSchema);
    const body = await readValidatedRequestBody(event, {
      contentType: "application/json",
      schema: relationshipsPatchSchema,
    });
    return updateRelationshipsHandler(readRequestContext(event), { headers, body });
  },
});

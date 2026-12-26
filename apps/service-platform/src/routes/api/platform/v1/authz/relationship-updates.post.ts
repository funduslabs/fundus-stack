import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../services/idempotency.ts";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { createRelationshipUpdateHandler } from "../../../../../modules/access/services/createRelationshipUpdateHandler.ts";
import { createRelationshipUpdateHeadersSchema } from "../../../../../modules/access/schemas/createRelationshipUpdateHeadersSchema.ts";
import { relationshipUpdatesCreateDocumentSchema } from "../../../../../modules/access/schemas/relationshipUpdatesCreateDocumentSchema.ts";
import { relationshipUpdatesDocumentSchema } from "../../../../../modules/access/schemas/relationshipUpdatesDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createRelationshipUpdate",
    tags: ["authz"],
    summary: "Change relationships in the service's namespace",
    description:
      "One `relationship-updates` resource holds 1 to 1000 updates, applied atomically: all or none. `touch` writes a relationship whether or not it exists; `create` fails the whole batch with `409` if one exists; `delete` removes one exact relationship and is a no-op if it is missing. The resource is not stored. Only the service account of a service holds `platform.write_relationships`, and only for the namespace of its slug: a user's JWT writes nothing, whichever service exchanged it. Platform relationships change only through resource endpoints. Writes belong in the same outbox as the data change. Store the returned ZedToken with the resource.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/IdempotencyKey" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": {
          schema: { $ref: "#/components/schemas/RelationshipUpdatesCreateDocument" },
        },
      },
    },
    responses: {
      "201": {
        description: "Written.",
        headers: { "Fundus-ZedToken": { $ref: "#/components/headers/FundusZedToken" } },
        content: {
          "application/vnd.api+json": {
            schema: { $ref: "#/components/schemas/RelationshipUpdatesDocument" },
          },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/AuthzForbidden" },
      "409": { $ref: "#/components/responses/AuthzConflict" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-events": [],
    "x-fundus-permission": "platform.write_relationships",
  },
});

/** `POST /authz/relationship-updates`: Change relationships in the service's namespace. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "createRelationshipUpdate",
      security: [["productJwt"]],
    }),
    idempotency(),
    operationResponses({
      "201": {
        contentType: JSON_API_MEDIA_TYPE,
        headers: ["Fundus-ZedToken"],
        schema: relationshipUpdatesDocumentSchema,
      },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, createRelationshipUpdateHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: relationshipUpdatesCreateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await createRelationshipUpdateHandler(context.value, {
      headers: headers.value,
      body: body.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

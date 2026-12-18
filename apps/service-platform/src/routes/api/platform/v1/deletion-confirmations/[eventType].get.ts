import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath } from "../../../../../services/readValidatedPath.ts";
import { readValidatedQuery } from "../../../../../services/readValidatedQuery.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { deletionConfirmationStatesDocumentSchema } from "../../../../../modules/tenancy/schemas/deletionConfirmationStatesDocumentSchema.ts";
import { getDeletionConfirmationHandler } from "../../../../../modules/tenancy/services/getDeletionConfirmationHandler.ts";
import { getDeletionConfirmationPathSchema } from "../../../../../modules/tenancy/schemas/getDeletionConfirmationPathSchema.ts";
import { getDeletionConfirmationQuerySchema } from "../../../../../modules/tenancy/schemas/getDeletionConfirmationQuerySchema.ts";
import { orThrowHttpError } from "../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getDeletionConfirmation",
    tags: ["events"],
    summary: "Whether the platform waits for the calling service to delete data of a tenant",
    description:
      "The confirmation the platform waits for, or has received, from the calling service in the deletion that runs now: of the tenant of the token (`platform.tenant.purge_due`), or of the data of the service's product in it (`platform.product.purge_due`). 404 when no such deletion runs, also once the platform has finished it. A service asks before it deletes the data of a product, so an event that arrives late, after the product was enabled again, deletes nothing. Called with the JWT of the service for that tenant, like `POST /deletion-confirmations`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      {
        name: "eventType",
        in: "path",
        required: true,
        schema: { type: "string", enum: ["platform.tenant.purge_due", "platform.product.purge_due"] },
      },
      { name: "fields[deletion-confirmations]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": {
            schema: { $ref: "#/components/schemas/DeletionConfirmationStatesDocument" },
          },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": {
        description: "Not the credential of a service (`code`: `forbidden`).",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ErrorDocument" } } },
      },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "self",
  },
});

/** `GET /deletion-confirmations/{eventType}`: Whether the platform waits for the calling service. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getDeletionConfirmation",
      security: [["productJwt"]],
      servesTenantBeingDeleted: true,
    }),
    operationResponses({
      "200": {
        contentType: jsonApiMediaType,
        schema: deletionConfirmationStatesDocumentSchema,
        headers: ["ETag"],
      },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, getDeletionConfirmationPathSchema);
    const query = await readValidatedQuery(event, { schema: getDeletionConfirmationQuerySchema });
    return getDeletionConfirmationHandler(orThrowHttpError(readRequestContext(event)), { path, query });
  },
});

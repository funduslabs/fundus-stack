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
import { createDeletionConfirmationHandler } from "../../../../../modules/tenancy/services/createDeletionConfirmationHandler.ts";
import { createDeletionConfirmationHeadersSchema } from "../../../../../modules/tenancy/schemas/createDeletionConfirmationHeadersSchema.ts";
import { deletionConfirmationsCreateDocumentSchema } from "../../../../../modules/tenancy/schemas/deletionConfirmationsCreateDocumentSchema.ts";
import { deletionConfirmationsDocumentSchema } from "../../../../../modules/tenancy/schemas/deletionConfirmationsDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createDeletionConfirmation",
    tags: ["events"],
    summary: "Confirm that the calling service has deleted the data of a tenant",
    description:
      "What a service answers to `platform.tenant.purge_due` and `platform.product.purge_due`, once it has deleted everything it stores about the tenant. Called with the JWT of the service for that tenant (client credentials grant, `audience` `platform`), which the platform still issues while the tenant is being deleted and after the product of the service was disabled; the service, its product and the tenant come from that token, never from the body. The platform deletes a tenant only after every installed service has confirmed, and the permissions and relationships of a product only after that product has, and there is no way around that. A repetition is 200 and changes nothing; before the final deletion has started it is 409, and so it is once the platform has finished the deletion of a product's data. After the platform has deleted a tenant, its host is 404 and the token endpoint answers `invalid_target`: a service that has confirmed treats both as done.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/IdempotencyKey" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": {
          schema: { $ref: "#/components/schemas/DeletionConfirmationsCreateDocument" },
        },
      },
    },
    responses: {
      "200": {
        description: "Confirmed earlier; nothing changed.",
        content: {
          "application/vnd.api+json": {
            schema: { $ref: "#/components/schemas/DeletionConfirmationsDocument" },
          },
        },
      },
      "201": {
        description: "Confirmed.",
        content: {
          "application/vnd.api+json": {
            schema: { $ref: "#/components/schemas/DeletionConfirmationsDocument" },
          },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": {
        description: "Not the credential of a service (`code`: `forbidden`).",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ErrorDocument" } } },
      },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-events": [],
    "x-fundus-permission": "self",
  },
});

/** `POST /deletion-confirmations`: Confirm that the calling service has deleted the data of a tenant. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "createDeletionConfirmation",
      security: [["productJwt"]],
      shouldServeTenantBeingDeleted: true,
    }),
    idempotency(),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: deletionConfirmationsDocumentSchema },
      "201": { contentType: JSON_API_MEDIA_TYPE, schema: deletionConfirmationsDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, createDeletionConfirmationHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: deletionConfirmationsCreateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await createDeletionConfirmationHandler(
      context.value,
      body.value.data.attributes.eventType,
    );
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

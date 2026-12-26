import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";
import { tourChoicesDocumentSchema } from "../../../../../../modules/directory/schemas/tourChoicesDocumentSchema.ts";
import { tourChoicesUpdateDocumentSchema } from "../../../../../../modules/directory/schemas/tourChoicesUpdateDocumentSchema.ts";
import { updateTourChoiceHandler } from "../../../../../../modules/directory/services/updateTourChoiceHandler.ts";
import { updateTourChoiceHeadersSchema } from "../../../../../../modules/directory/schemas/updateTourChoiceHeadersSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "updateTourChoice",
    tags: ["auth"],
    summary: "Choose between a tour and exploring",
    description:
      "Stores the answer of the calling user, `tour` or `exploration`; it can be changed later, but not taken back. The user is the session's: `data.id` must be the caller's own id (422). Whoever is never asked, as everyone but the owner a demo was made for, gets 409. The event carries the answer and nothing about the user.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/IfMatch" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/TourChoicesUpdateDocument" } },
      },
    },
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/TourChoicesDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "428": { $ref: "#/components/responses/PreconditionRequired" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "self",
    "x-fundus-events": ["platform.tour_choice.updated"],
  },
});

/** `PATCH /auth/me/tour-choice`: Choose between a tour and exploring. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "updateTourChoice",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: tourChoicesDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, updateTourChoiceHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: tourChoicesUpdateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await updateTourChoiceHandler(context.value, { headers: headers.value, body: body.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

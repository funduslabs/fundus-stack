import { JSON_API_MEDIA_TYPE, readValidatedQuery, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { tourChoicesDocumentSchema } from "../../../../../../modules/directory/schemas/tourChoicesDocumentSchema.ts";
import { getTourChoiceHandler } from "../../../../../../modules/directory/services/getTourChoiceHandler.ts";
import { getTourChoiceQuerySchema } from "../../../../../../modules/directory/schemas/getTourChoiceQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getTourChoice",
    tags: ["auth"],
    summary: "Get your choice between a tour and exploring",
    description:
      "Whether the calling user still has to be asked if they want a guided tour (`isAsked`), and what they answered (`choice`). Only the owner a demo was made for is asked, once: for everyone else `isAsked` is `false` and there is no `choice`. Whether a tour is offered at all is up to the modules of the console.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ name: "fields[tour-choices]", in: "query", schema: { type: "string" } }],
    responses: {
      "200": {
        description: "OK",
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
        content: {
          "application/vnd.api+json": {
            schema: { $ref: "#/components/schemas/TourChoicesDocument" },
          },
        },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "self",
  },
});

/** `GET /auth/me/tour-choice`: whether the calling user still has to be asked for a tour, and their answer. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getTourChoice",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": {
        contentType: JSON_API_MEDIA_TYPE,
        schema: tourChoicesDocumentSchema,
        headers: ["ETag"],
      },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: getTourChoiceQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await getTourChoiceHandler(context.value, { query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

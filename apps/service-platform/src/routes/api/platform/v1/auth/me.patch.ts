import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedHeaders } from "../../../../../services/readValidatedHeaders.ts";
import { readValidatedQuery } from "../../../../../services/readValidatedQuery.ts";
import { readValidatedRequestBody } from "../../../../../services/readValidatedRequestBody.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { emptyQuerySchema } from "../../../../../schemas/emptyQuerySchema.ts";
import { usersDocumentSchema } from "../../../../../schemas/usersDocumentSchema.ts";
import { meUpdateDocumentSchema } from "../../../../../modules/directory/schemas/meUpdateDocumentSchema.ts";
import { updateMeHandler } from "../../../../../modules/directory/services/updateMeHandler.ts";
import { updateMeHeadersSchema } from "../../../../../modules/directory/schemas/updateMeHeadersSchema.ts";
import { orThrowHttpError } from "../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "updateMe",
    tags: ["auth"],
    summary: "Change your own language and theme",
    description:
      "Sets `locale` and `theme` of the signed-in user, the only attributes that change; any other attribute or value is 400. The user is the session's: `data.id` must be the caller's own id (422). The console reads both at sign-in, so they follow the account to every browser.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/IfMatch" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/MeUpdateDocument" } },
      },
    },
    responses: {
      "200": {
        description: "OK",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/UsersDocument" } } },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "428": { $ref: "#/components/responses/PreconditionRequired" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "self",
    "x-fundus-events": ["platform.user.updated"],
  },
});

/** `PATCH /auth/me`: Change your own language and theme. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "updateMe",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: usersDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, updateMeHeadersSchema);
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: meUpdateDocumentSchema,
    });
    return updateMeHandler(orThrowHttpError(readRequestContext(event)), { headers, body });
  },
});

import { JSON_API_MEDIA_TYPE, readValidatedQuery, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { listMfaFactorsHandler } from "../../../../../../modules/identity/services/listMfaFactorsHandler.ts";
import { listMfaFactorsQuerySchema } from "../../../../../../modules/identity/schemas/listMfaFactorsQuerySchema.ts";
import { mfaFactorsListDocumentSchema } from "../../../../../../modules/identity/schemas/mfaFactorsListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listMfaFactors",
    tags: ["mfa"],
    summary: "List your authenticator apps",
    description: "Your own authenticator apps.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      { name: "fields[mfa-factors]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/MfaFactorsListDocument" } },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }],
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "self",
  },
});

/** `GET /auth/mfa-factors`: List your authenticator apps. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listMfaFactors",
      security: [["sessionCookie"]],
    }),
    operationResponses({ "200": { contentType: JSON_API_MEDIA_TYPE, schema: mfaFactorsListDocumentSchema } }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: listMfaFactorsQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await listMfaFactorsHandler(context.value, { query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

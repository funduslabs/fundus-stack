import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedQuery } from "../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../http/middlewares/operationMiddleware.ts";
import { operationResponses } from "../../../../../../http/middlewares/operationResponses.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import { listMfaFactorsHandler } from "../../../../../../modules/identity/handlers/listMfaFactorsHandler.ts";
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
    operationResponses({ "200": { contentType: jsonApiMediaType, schema: mfaFactorsListDocumentSchema } }),
  ],
  handler: async (event) => {
    const query = await readValidatedQuery(event, { schema: listMfaFactorsQuerySchema });
    return listMfaFactorsHandler(readRequestContext(event), { query });
  },
});

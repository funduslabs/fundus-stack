import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath } from "../../../../../../services/readValidatedPath.ts";
import { readValidatedQuery } from "../../../../../../services/readValidatedQuery.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { mfaFactorsDocumentSchema } from "../../../../../../modules/identity/schemas/mfaFactorsDocumentSchema.ts";
import { getUserMfaFactorHandler } from "../../../../../../modules/identity/services/getUserMfaFactorHandler.ts";
import { getUserMfaFactorPathSchema } from "../../../../../../modules/identity/schemas/getUserMfaFactorPathSchema.ts";
import { getUserMfaFactorQuerySchema } from "../../../../../../modules/identity/schemas/getUserMfaFactorQuerySchema.ts";
import { orThrowHttpError } from "../../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getUserMfaFactor",
    tags: ["mfa"],
    summary: "Get one of your authenticator apps",
    description: "Someone else's app is 404.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { name: "fields[mfa-factors]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/MfaFactorsDocument" } },
        },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }],
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "self",
  },
});

/** `GET /auth/mfa-factors/{id}`: Get one of your authenticator apps. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getUserMfaFactor",
      security: [["sessionCookie"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: mfaFactorsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, getUserMfaFactorPathSchema);
    const query = await readValidatedQuery(event, { schema: getUserMfaFactorQuerySchema });
    return getUserMfaFactorHandler(orThrowHttpError(readRequestContext(event)), { path, query });
  },
});

import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath, readValidatedQuery } from "../../../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../../http/middlewares/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../../http/middlewares/operationResponses.ts";
import { readRequestContext } from "../../../../../../../../http/readRequestContext.ts";
import { listUserMfaFactorsHandler } from "../../../../../../../../modules/identity/handlers/listUserMfaFactorsHandler.ts";
import { listUserMfaFactorsPathSchema } from "../../../../../../../../modules/identity/schemas/listUserMfaFactorsPathSchema.ts";
import { listUserMfaFactorsQuerySchema } from "../../../../../../../../modules/identity/schemas/listUserMfaFactorsQuerySchema.ts";
import { mfaFactorsListDocumentSchema } from "../../../../../../../../modules/identity/schemas/mfaFactorsListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listUserMfaFactors",
    tags: ["mfa"],
    summary: "List a user's authenticator apps",
    description:
      "Another user's authenticator apps, so an admin can find the one to reset. Your own are at `GET /auth/mfa-factors`. Needs `platform.manage_users` (403); an unknown user is 404.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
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
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }],
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "platform.manage_users",
  },
});

/** `GET /organization/users/{id}/mfa`: List a user's authenticator apps. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listUserMfaFactors",
      security: [["sessionCookie"]],
    }),
    operationResponses({ "200": { contentType: jsonApiMediaType, schema: mfaFactorsListDocumentSchema } }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, listUserMfaFactorsPathSchema);
    const query = await readValidatedQuery(event, { schema: listUserMfaFactorsQuerySchema });
    return listUserMfaFactorsHandler(readRequestContext(event), { path, query });
  },
});

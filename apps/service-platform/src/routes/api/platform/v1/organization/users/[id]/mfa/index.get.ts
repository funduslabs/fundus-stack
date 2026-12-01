import { jsonApiMediaType, readValidatedPath, readValidatedQuery } from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../../../http/readRequestContext.ts";
import {
  listUserMfaFactorsHandler,
  listUserMfaFactorsPathSchema,
  listUserMfaFactorsQuerySchema,
  mfaFactorsListDocumentSchema,
} from "../../../../../../../../modules/identity/index.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listUserMfaFactors",
    tags: ["mfa"],
    summary: "List a user's authenticator apps",
    description:
      "Your own authenticator apps, or another user's so an admin can find the factor to reset. Pass your own id (`GET /auth/me`) for yours.",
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
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-permission": "self, or platform.manage_users",
  },
});

/** `GET /organization/users/{id}/mfa`: List a user's authenticator apps. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listUserMfaFactors",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({ "200": { contentType: jsonApiMediaType, schema: mfaFactorsListDocumentSchema } }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, listUserMfaFactorsPathSchema);
    const query = await readValidatedQuery(event, { schema: listUserMfaFactorsQuerySchema });
    return listUserMfaFactorsHandler(readRequestContext(event), { path, query });
  },
});

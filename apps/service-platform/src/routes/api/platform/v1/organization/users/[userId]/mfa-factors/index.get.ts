import {
  JSON_API_MEDIA_TYPE,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../../services/readRequestContext.ts";
import { listUserMfaFactorsHandler } from "../../../../../../../../modules/identity/services/listUserMfaFactorsHandler.ts";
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
      { name: "userId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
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

/** `GET /organization/users/{userId}/mfa-factors`: List a user's authenticator apps. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listUserMfaFactors",
      security: [["sessionCookie"]],
    }),
    operationResponses({ "200": { contentType: JSON_API_MEDIA_TYPE, schema: mfaFactorsListDocumentSchema } }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, listUserMfaFactorsPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: listUserMfaFactorsQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await listUserMfaFactorsHandler(context.value, { path: path.value, query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

import { jsonApiMediaType, readValidatedPath, readValidatedQuery } from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import {
  operationMiddleware,
  operationResponses,
} from "../../../../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../../../../http/readRequestContext.ts";
import {
  getUserMfaRecoveryCodesHandler,
  getUserMfaRecoveryCodesPathSchema,
  getUserMfaRecoveryCodesQuerySchema,
  recoveryCodeSetsDocumentSchema,
} from "../../../../../../../../../modules/identity/index.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getUserMfaRecoveryCodes",
    tags: ["mfa"],
    summary: "Count the unused recovery codes of an authenticator app",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { name: "mfaId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
      { name: "fields[recovery-code-sets]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/RecoveryCodeSetsDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }],
    "x-fundus-permission": "self (session only)",
  },
});

/** `GET /organization/users/{id}/mfa/{mfaId}/codes`: Count the unused recovery codes of an authenticator app. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getUserMfaRecoveryCodes",
      servers: ["tenantHost"],
      security: [["sessionCookie"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: recoveryCodeSetsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, getUserMfaRecoveryCodesPathSchema);
    const query = await readValidatedQuery(event, { schema: getUserMfaRecoveryCodesQuerySchema });
    return getUserMfaRecoveryCodesHandler(readRequestContext(event), { path, query });
  },
});

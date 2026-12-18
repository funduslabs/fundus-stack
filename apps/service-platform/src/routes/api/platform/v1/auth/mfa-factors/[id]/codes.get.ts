import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath } from "../../../../../../../services/readValidatedPath.ts";
import { readValidatedQuery } from "../../../../../../../services/readValidatedQuery.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../services/readRequestContext.ts";
import { getUserMfaRecoveryCodesHandler } from "../../../../../../../modules/identity/services/getUserMfaRecoveryCodesHandler.ts";
import { getUserMfaRecoveryCodesPathSchema } from "../../../../../../../modules/identity/schemas/getUserMfaRecoveryCodesPathSchema.ts";
import { getUserMfaRecoveryCodesQuerySchema } from "../../../../../../../modules/identity/schemas/getUserMfaRecoveryCodesQuerySchema.ts";
import { recoveryCodeSetsDocumentSchema } from "../../../../../../../modules/identity/schemas/recoveryCodeSetsDocumentSchema.ts";
import { orThrowHttpError } from "../../../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getUserMfaRecoveryCodes",
    tags: ["mfa"],
    summary: "Count the unused recovery codes of an authenticator app",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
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
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "self",
  },
});

/** `GET /auth/mfa-factors/{id}/codes`: Count the unused recovery codes of an authenticator app. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getUserMfaRecoveryCodes",
      security: [["sessionCookie"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: recoveryCodeSetsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, getUserMfaRecoveryCodesPathSchema);
    const query = await readValidatedQuery(event, { schema: getUserMfaRecoveryCodesQuerySchema });
    return getUserMfaRecoveryCodesHandler(orThrowHttpError(readRequestContext(event)), { path, query });
  },
});

import {
  JSON_API_MEDIA_TYPE,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../services/readRequestContext.ts";
import { getUserMfaRecoveryCodesHandler } from "../../../../../../../modules/identity/services/getUserMfaRecoveryCodesHandler.ts";
import { getUserMfaRecoveryCodesPathSchema } from "../../../../../../../modules/identity/schemas/getUserMfaRecoveryCodesPathSchema.ts";
import { getUserMfaRecoveryCodesQuerySchema } from "../../../../../../../modules/identity/schemas/getUserMfaRecoveryCodesQuerySchema.ts";
import { recoveryCodeSetsDocumentSchema } from "../../../../../../../modules/identity/schemas/recoveryCodeSetsDocumentSchema.ts";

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

/** `GET /auth/mfa-factors/{id}/recovery-codes`: Count the unused recovery codes of an authenticator app. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getUserMfaRecoveryCodes",
      security: [["sessionCookie"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: recoveryCodeSetsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, getUserMfaRecoveryCodesPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: getUserMfaRecoveryCodesQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await getUserMfaRecoveryCodesHandler(context.value, {
      path: path.value,
      query: query.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

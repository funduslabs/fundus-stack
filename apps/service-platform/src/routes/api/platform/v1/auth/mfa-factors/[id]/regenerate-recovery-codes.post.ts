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
import { regenerateRecoveryCodesMfaFactorHandler } from "../../../../../../../modules/identity/services/regenerateRecoveryCodesMfaFactorHandler.ts";
import { regenerateRecoveryCodesMfaFactorPathSchema } from "../../../../../../../modules/identity/schemas/regenerateRecoveryCodesMfaFactorPathSchema.ts";
import { regenerateRecoveryCodesMfaFactorResponse201Schema } from "../../../../../../../modules/identity/schemas/regenerateRecoveryCodesMfaFactorResponse201Schema.ts";
import { emptyQuerySchema } from "../../../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "regenerateRecoveryCodesMfaFactor",
    tags: ["mfa"],
    summary: "Generate new recovery codes for an authenticator app",
    description:
      "Invalidates the old codes of this app. Needs an active app (409 otherwise) and a session confirmed within the last 10 minutes (403 `reauthentication_required`, see `POST /auth/sessions/current/reauthenticate`), so a hijacked session cannot read out fresh recovery codes. Another user's app or an unknown one is 404.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }],
    responses: {
      "201": {
        description: "Created",
        content: {
          "application/vnd.api+json": {
            schema: {
              allOf: [
                { $ref: "#/components/schemas/RecoveryCodeSetsDocument" },
                {
                  type: "object",
                  required: ["meta"],
                  properties: { meta: { $ref: "#/components/schemas/RecoveryCodesMeta" } },
                },
              ],
            },
          },
        },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/ReauthenticationRequired" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }],
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "self",
    "x-fundus-events": ["platform.recovery_codes.generated"],
  },
});

/** `POST /auth/mfa-factors/{id}/regenerate-recovery-codes`: Generate new recovery codes for an authenticator app. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "regenerateRecoveryCodesMfaFactor",
      security: [["sessionCookie"]],
    }),
    operationResponses({
      "201": { contentType: JSON_API_MEDIA_TYPE, schema: regenerateRecoveryCodesMfaFactorResponse201Schema },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, regenerateRecoveryCodesMfaFactorPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await regenerateRecoveryCodesMfaFactorHandler(context.value, { path: path.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

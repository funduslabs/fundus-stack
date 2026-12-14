import { jsonApiMediaType, readValidatedPath, readValidatedQuery } from "@funduslabs/server";
import { defineHandler, defineRouteMeta } from "nitro";
import {
  operationMiddleware,
  operationResponses,
} from "../../../../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../../../../http/readRequestContext.ts";
import {
  regenerateUserMfaRecoveryCodesHandler,
  regenerateUserMfaRecoveryCodesPathSchema,
  regenerateUserMfaRecoveryCodesResponse201Schema,
} from "../../../../../../../../../modules/identity/index.ts";
import { emptyQuerySchema } from "../../../../../../../../../shared/schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "regenerateUserMfaRecoveryCodes",
    tags: ["mfa"],
    summary: "Generate new recovery codes for an authenticator app",
    description:
      "Invalidates the old codes of this app. Needs an active app (409 otherwise) and a session confirmed within the last 10 minutes (403 `reauthentication_required`, see `POST /auth/sessions/current/reauthenticate`), so a hijacked session cannot read out fresh recovery codes. Another user's app or an unknown one is 404.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { name: "mfaId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
    ],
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
    "x-fundus-permission": "self (session only)",
    "x-fundus-events": ["platform.recovery_codes.generated"],
  },
});

/** `POST /organization/users/{id}/mfa/{mfaId}/codes`: Generate new recovery codes for an authenticator app. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "regenerateUserMfaRecoveryCodes",
      servers: ["tenantHost"],
      security: [["sessionCookie"]],
    }),
    operationResponses({
      "201": { contentType: jsonApiMediaType, schema: regenerateUserMfaRecoveryCodesResponse201Schema },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, regenerateUserMfaRecoveryCodesPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    return regenerateUserMfaRecoveryCodesHandler(readRequestContext(event), { path });
  },
});

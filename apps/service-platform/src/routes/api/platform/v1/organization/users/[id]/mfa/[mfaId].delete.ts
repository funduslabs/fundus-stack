import { readValidatedPath, readValidatedQuery } from "@funduslabs/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../../../http/readRequestContext.ts";
import {
  deleteUserMfaFactorHandler,
  deleteUserMfaFactorPathSchema,
} from "../../../../../../../../modules/identity/index.ts";
import { emptyQuerySchema } from "../../../../../../../../shared/schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "deleteUserMfaFactor",
    tags: ["mfa"],
    summary: "Remove an authenticator app",
    description:
      "Also deletes the recovery codes of this app. Refused (409) for the last active factor while MFA is required: always for break-glass accounts, and when the organization requires MFA. Removing an active app needs a session confirmed within the last 10 minutes (403 `reauthentication_required`, see `POST /auth/sessions/current/reauthenticate`), so a hijacked session cannot remove the second factor; a `pending` app is removed without it. To remove another user's factor, an admin uses `reset`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { name: "mfaId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
    ],
    responses: {
      "204": { $ref: "#/components/responses/NoContent" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/ReauthenticationRequired" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }],
    "x-fundus-permission": "self (session only)",
    "x-fundus-events": ["platform.mfa_factor.deleted"],
  },
});

/** `DELETE /organization/users/{id}/mfa/{mfaId}`: Remove an authenticator app. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "deleteUserMfaFactor",
      servers: ["tenantHost"],
      security: [["sessionCookie"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, deleteUserMfaFactorPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    return deleteUserMfaFactorHandler(readRequestContext(event), { path });
  },
});

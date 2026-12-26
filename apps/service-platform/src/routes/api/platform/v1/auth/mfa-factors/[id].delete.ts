import {
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { deleteUserMfaFactorHandler } from "../../../../../../modules/identity/services/deleteUserMfaFactorHandler.ts";
import { deleteUserMfaFactorHeadersSchema } from "../../../../../../modules/identity/schemas/deleteUserMfaFactorHeadersSchema.ts";
import { deleteUserMfaFactorPathSchema } from "../../../../../../modules/identity/schemas/deleteUserMfaFactorPathSchema.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "deleteUserMfaFactor",
    tags: ["mfa"],
    summary: "Remove an authenticator app",
    description:
      "Also deletes the recovery codes of this app. Refused (409) for the last active factor while MFA is required: always for break-glass accounts, and when the organization requires MFA. Removing an active app needs a session confirmed within the last 10 minutes (403 `reauthentication_required`, see `POST /auth/sessions/current/reauthenticate`), so a hijacked session cannot remove the second factor; a `pending` app is removed without it. To remove another user's factor, an admin uses `reset`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IfMatchWhenSent" }],
    responses: {
      "204": { $ref: "#/components/responses/NoContent" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/ReauthenticationRequired" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }],
    "x-fundus-ends-access": true,
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "self",
    "x-fundus-events": ["platform.mfa_factor.deleted"],
  },
});

/** `DELETE /auth/mfa-factors/{id}`: Remove an authenticator app. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "deleteUserMfaFactor",
      security: [["sessionCookie"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, deleteUserMfaFactorPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, deleteUserMfaFactorHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const result = await deleteUserMfaFactorHandler(context.value, {
      path: path.value,
      headers: headers.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

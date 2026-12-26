import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../../../../../services/idempotency.ts";
import { operationMiddleware } from "../../../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../../../services/readRequestContext.ts";
import { resetUserMfaFactorHandler } from "../../../../../../../../../modules/identity/services/resetUserMfaFactorHandler.ts";
import { resetUserMfaFactorHeadersSchema } from "../../../../../../../../../modules/identity/schemas/resetUserMfaFactorHeadersSchema.ts";
import { resetUserMfaFactorPathSchema } from "../../../../../../../../../modules/identity/schemas/resetUserMfaFactorPathSchema.ts";
import { emptyQuerySchema } from "../../../../../../../../../schemas/emptyQuerySchema.ts";
import { usersDocumentSchema } from "../../../../../../../../../schemas/usersDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "resetUserMfaFactor",
    tags: ["users"],
    summary: "Reset one of a user's authenticator apps",
    description:
      "Deletes the authenticator app and its recovery codes and revokes the user's sessions, for a user who lost that device. If MFA is required, the user enrols again at the next sign-in. Only owners reset an owner's app (403 `permission_not_held`). Resetting one of your own apps is 409: remove it with `DELETE /auth/mfa-factors/{id}`, which asks for a confirmed session.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { name: "userId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
      { $ref: "#/components/parameters/Id" },
      { $ref: "#/components/parameters/IdempotencyKey" },
    ],
    responses: {
      "200": {
        description: "OK",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/UsersDocument" } } },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }],
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "platform.manage_users",
    "x-fundus-events": ["platform.user.mfa_reset"],
  },
});

/** `POST /organization/users/{userId}/mfa-factors/{id}/reset`: Reset one of a user's authenticator apps. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "resetUserMfaFactor",
      security: [["sessionCookie"]],
    }),
    idempotency(),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: usersDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, resetUserMfaFactorPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, resetUserMfaFactorHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const result = await resetUserMfaFactorHandler(context.value, {
      path: path.value,
      headers: headers.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

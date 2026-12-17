import { jsonApiMediaType } from "@fundusstack/server";
import {
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
} from "../../../../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import {
  idempotency,
  operationMiddleware,
  operationResponses,
} from "../../../../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../../../../http/readRequestContext.ts";
import {
  resetUserMfaFactorHandler,
  resetUserMfaFactorHeadersSchema,
  resetUserMfaFactorPathSchema,
} from "../../../../../../../../../modules/identity/index.ts";
import { emptyQuerySchema } from "../../../../../../../../../shared/schemas/emptyQuerySchema.ts";
import { usersDocumentSchema } from "../../../../../../../../../shared/schemas/usersDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "resetUserMfaFactor",
    tags: ["users"],
    summary: "Reset one of a user's authenticator apps",
    description:
      "Deletes the authenticator app and its recovery codes and revokes the user's sessions, for a user who lost that device. If MFA is required, the user enrols again at the next sign-in. Only owners reset an owner's app (403 `permission_not_held`). Resetting one of your own apps is 409: remove it with `DELETE /auth/mfa-factors/{id}`, which asks for a confirmed session.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { name: "mfaId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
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

/** `POST /organization/users/{id}/mfa/{mfaId}/reset`: Reset one of a user's authenticator apps. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "resetUserMfaFactor",
      servers: ["tenantHost"],
      security: [["sessionCookie"]],
    }),
    idempotency(),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: usersDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, resetUserMfaFactorPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, resetUserMfaFactorHeadersSchema);
    return resetUserMfaFactorHandler(readRequestContext(event), { path, headers });
  },
});

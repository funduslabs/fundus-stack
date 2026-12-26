import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../../services/idempotency.ts";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { createUserHandler } from "../../../../../../modules/directory/services/createUserHandler.ts";
import { createUserHeadersSchema } from "../../../../../../modules/directory/schemas/createUserHeadersSchema.ts";
import { usersCreateDocumentSchema } from "../../../../../../modules/directory/schemas/usersCreateDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";
import { usersDocumentSchema } from "../../../../../../schemas/usersDocumentSchema.ts";
import { ACCESS_OPERATIONS } from "../../../../../../modules/access/services/ACCESS_OPERATIONS.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createUser",
    tags: ["users"],
    summary: "Create an active user",
    description:
      "Needs `platform.manage_users` (403). Creates the user and sends a welcome email; the user signs in with an email code. There are no passwords. Use invitations to let people join themselves. `meta.shouldSendWelcomeEmail: false` creates the user silently, for bulk provisioning (SCIM) where the identity provider announces the account. `relationships.roles` and `relationships.teams` assign roles and team memberships in the same, atomic request: assigning roles needs `platform.manage_access` and every permission they confer (403 `permission_not_held`), adding to teams needs `platform.manage_teams` (403); unknown roles or teams are 422 with `source.pointer`, teams `managedBy` a connector 409 `managed_externally`. An `externalId` that another user of the organization already has is 409 `external_id_taken`, an address that already has a user 409 `already_member`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/IdempotencyKey" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/UsersCreateDocument" } },
      },
    },
    responses: {
      "201": {
        description: "Created",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/UsersDocument" } } },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "409": { $ref: "#/components/responses/Conflict" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_users",
    "x-fundus-events": ["platform.user.created", "platform.role.assigned", "platform.team.member_added"],
  },
});

/** `POST /organization/users`: Create an active user. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "createUser",
      security: [["productJwt"]],
    }),
    idempotency(),
    operationResponses({
      "201": { contentType: JSON_API_MEDIA_TYPE, schema: usersDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, createUserHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: usersCreateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await createUserHandler(context.value, {
      headers: headers.value,
      body: body.value,
      access: ACCESS_OPERATIONS,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

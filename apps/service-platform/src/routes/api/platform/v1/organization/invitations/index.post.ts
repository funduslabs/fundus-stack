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
import { createInvitationHandler } from "../../../../../../modules/directory/services/createInvitationHandler.ts";
import { createInvitationHeadersSchema } from "../../../../../../modules/directory/schemas/createInvitationHeadersSchema.ts";
import { invitationsCreateDocumentSchema } from "../../../../../../modules/directory/schemas/invitationsCreateDocumentSchema.ts";
import { invitationsDocumentSchema } from "../../../../../../modules/directory/schemas/invitationsDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";
import { ACCESS_OPERATIONS } from "../../../../../../modules/access/services/ACCESS_OPERATIONS.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createInvitation",
    tags: ["invitations"],
    summary: "Invite someone by email",
    description:
      "`relationships.roles` and `relationships.teams` are applied when the invitation is accepted, so the user starts with them. They are checked now like the separate assignments: roles need `platform.manage_access` and every permission they confer, teams `platform.manage_teams` (403 `permission_not_held`); unknown ids are 422, and `meta.shouldIncludeSubteams` on a role is 422. A role or team deleted before acceptance is skipped. An address that already has a user in the organization (409 `already_member`) or a pending invitation (409 `already_invited`) is refused. The invitation mail is sent after the invitation is stored. Needs `platform.manage_users` (403).",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/IdempotencyKey" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/InvitationsCreateDocument" } },
      },
    },
    responses: {
      "201": {
        description: "Created",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/InvitationsDocument" } },
        },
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
    "x-fundus-events": ["platform.user.invited"],
  },
});

/** `POST /organization/invitations`: Invite someone by email. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "createInvitation",
      security: [["productJwt"]],
    }),
    idempotency(),
    operationResponses({
      "201": { contentType: JSON_API_MEDIA_TYPE, schema: invitationsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, createInvitationHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: invitationsCreateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await createInvitationHandler(context.value, {
      headers: headers.value,
      body: body.value,
      access: ACCESS_OPERATIONS,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

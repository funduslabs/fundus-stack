import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedHeaders } from "../../../../../../services/readValidatedHeaders.ts";
import { readValidatedQuery } from "../../../../../../services/readValidatedQuery.ts";
import { readValidatedRequestBody } from "../../../../../../services/readValidatedRequestBody.ts";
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
import { accessOperations } from "../../../../../../modules/access/services/accessOperations.ts";
import { orThrowHttpError } from "../../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createInvitation",
    tags: ["invitations"],
    summary: "Invite someone by email",
    description:
      "`relationships.roles` and `relationships.teams` are applied when the invitation is accepted, so the user starts with them. They are checked now like the separate assignments: roles need `platform.manage_access` and every permission they confer, teams `platform.manage_teams` (403 `permission_not_held`); unknown ids are 422, and `meta.includeSubteams` on a role is 422. A role or team deleted before acceptance is skipped. An address that already has a user in the organization (409 `already_member`) or a pending invitation (409 `already_invited`) is refused. The invitation mail is sent after the invitation is stored. Needs `platform.manage_users` (403).",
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
      "201": { contentType: jsonApiMediaType, schema: invitationsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, createInvitationHeadersSchema);
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: invitationsCreateDocumentSchema,
    });
    return createInvitationHandler(orThrowHttpError(readRequestContext(event)), {
      headers,
      body,
      access: accessOperations,
    });
  },
});

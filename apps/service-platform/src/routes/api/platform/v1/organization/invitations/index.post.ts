import {
  jsonApiMediaType,
  readValidatedHeaders,
  readValidatedQuery,
  readValidatedRequestBody,
} from "@funduslabs/server";
import { defineHandler, defineRouteMeta } from "nitro";
import {
  idempotency,
  operationMiddleware,
  operationResponses,
} from "../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import {
  createInvitationHandler,
  createInvitationHeadersSchema,
  invitationsCreateDocumentSchema,
  invitationsDocumentSchema,
} from "../../../../../../modules/directory/index.ts";
import { emptyQuerySchema } from "../../../../../../shared/schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createInvitation",
    tags: ["invitations"],
    summary: "Invite someone by email",
    description:
      "`relationships.roles` and `relationships.teams` are applied when the invitation is accepted, so the user starts with them. They are checked now like the separate assignments: roles need `platform.manage_access` and every permission they confer, teams `platform.manage_teams` (403 `permission_not_held`); unknown ids are 422, and `meta.includeSubteams` on a role is 422. A role or team deleted before acceptance is skipped. An address that already has a user in the organization (409 `already_member`) or a pending invitation (409 `already_invited`) is refused. The invitation mail is sent after the invitation is stored. Without `platform.manage_users` the collection is 404.",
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
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-permission":
      "platform.manage_users; with roles also platform.manage_access, with teams also platform.manage_teams",
    "x-fundus-events": ["platform.user.invited"],
  },
});

/** `POST /organization/invitations`: Invite someone by email. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "createInvitation",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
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
    return createInvitationHandler(readRequestContext(event), { headers, body });
  },
});

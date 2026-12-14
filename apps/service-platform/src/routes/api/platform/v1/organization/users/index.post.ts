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
  createUserHandler,
  createUserHeadersSchema,
  usersCreateDocumentSchema,
} from "../../../../../../modules/directory/index.ts";
import { emptyQuerySchema } from "../../../../../../shared/schemas/emptyQuerySchema.ts";
import { usersDocumentSchema } from "../../../../../../shared/schemas/usersDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createUser",
    tags: ["users"],
    summary: "Create an active user",
    description:
      "Needs `platform.manage_users` (404 otherwise, like every denied operation). Creates the user and sends a welcome email; the user signs in with an email code. There are no passwords. Use invitations to let people join themselves. `meta.sendWelcomeEmail: false` creates the user silently, for bulk provisioning (SCIM) where the identity provider announces the account. `relationships.roles` and `relationships.teams` assign roles and team memberships in the same, atomic request: assigning roles needs `platform.manage_access` and every permission they confer (403 `permission_not_held`), adding to teams needs `platform.manage_teams` (403); unknown roles or teams are 422 with `source.pointer`, teams `managedBy` a connector 409 `managed_externally`. An `externalId` that another user of the organization already has is 409 `external_id_taken`, an address that already has a user 409 `already_member`.",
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
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-permission":
      "platform.manage_users; with roles also platform.manage_access, with teams also platform.manage_teams",
    "x-fundus-events": ["platform.user.created", "platform.role.assigned", "platform.team.member_added"],
  },
});

/** `POST /organization/users`: Create an active user. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "createUser",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    idempotency(),
    operationResponses({
      "201": { contentType: jsonApiMediaType, schema: usersDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, createUserHeadersSchema);
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: usersCreateDocumentSchema,
    });
    return createUserHandler(readRequestContext(event), { headers, body });
  },
});

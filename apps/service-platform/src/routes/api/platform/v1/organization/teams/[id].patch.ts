import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { teamsDocumentSchema } from "../../../../../../modules/directory/schemas/teamsDocumentSchema.ts";
import { teamsUpdateDocumentSchema } from "../../../../../../modules/directory/schemas/teamsUpdateDocumentSchema.ts";
import { updateTeamHandler } from "../../../../../../modules/directory/services/updateTeamHandler.ts";
import { updateTeamHeadersSchema } from "../../../../../../modules/directory/schemas/updateTeamHeadersSchema.ts";
import { updateTeamPathSchema } from "../../../../../../modules/directory/schemas/updateTeamPathSchema.ts";
import { ACCESS_OPERATIONS } from "../../../../../../modules/access/services/ACCESS_OPERATIONS.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "updateTeam",
    tags: ["teams"],
    summary: "Update a team",
    description:
      "Changing `relationships.parent` moves the team with its subteams; a parent that is the team itself or one of its subteams is a 409 `team_cycle`. The caller must hold every permission the team newly inherits there (roles and permissions given with `shouldIncludeSubteams` to the new parent and the teams above it), and be an owner if that includes the owner role: 403 `permission_not_held` (no escalation). A team with `managedBy` set is maintained by that connector: changing `name`, `description` or `externalId` is 409 `managed_externally`; `parent` stays editable, since identity providers have flat groups. Admins release a team with `managedBy: null`; setting a connector is reserved for the connector itself (403).",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IfMatch" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/TeamsUpdateDocument" } },
      },
    },
    responses: {
      "200": {
        description: "OK",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/TeamsDocument" } } },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "428": { $ref: "#/components/responses/PreconditionRequired" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_teams",
    "x-fundus-events": ["platform.team.updated"],
  },
});

/** `PATCH /organization/teams/{id}`: Update a team. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "updateTeam",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: teamsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, updateTeamPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, updateTeamHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: teamsUpdateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await updateTeamHandler(context.value, {
      path: path.value,
      headers: headers.value,
      body: body.value,
      access: ACCESS_OPERATIONS,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

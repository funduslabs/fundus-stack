import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedHeaders } from "../../../../../../services/readValidatedHeaders.ts";
import { readValidatedQuery } from "../../../../../../services/readValidatedQuery.ts";
import { readValidatedRequestBody } from "../../../../../../services/readValidatedRequestBody.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../../services/idempotency.ts";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { createTeamHandler } from "../../../../../../modules/directory/services/createTeamHandler.ts";
import { createTeamHeadersSchema } from "../../../../../../modules/directory/schemas/createTeamHeadersSchema.ts";
import { teamsCreateDocumentSchema } from "../../../../../../modules/directory/schemas/teamsCreateDocumentSchema.ts";
import { teamsDocumentSchema } from "../../../../../../modules/directory/schemas/teamsDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";
import { orThrowHttpError } from "../../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createTeam",
    tags: ["teams"],
    summary: "Create a team",
    description:
      "`relationships.parent` makes it a subteam; an unknown parent is 422. An `externalId` another team has is 409 `external_id_taken`. Needs `platform.manage_teams` (403). Roles and permissions of a parent team reach a subteam's members only where their assignment sets `includeSubteams`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/IdempotencyKey" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/TeamsCreateDocument" } },
      },
    },
    responses: {
      "201": {
        description: "Created",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/TeamsDocument" } } },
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
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_teams",
    "x-fundus-events": ["platform.team.created"],
  },
});

/** `POST /organization/teams`: Create a team. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "createTeam",
      security: [["productJwt"]],
    }),
    idempotency(),
    operationResponses({
      "201": { contentType: jsonApiMediaType, schema: teamsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, createTeamHeadersSchema);
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: teamsCreateDocumentSchema,
    });
    return createTeamHandler(orThrowHttpError(readRequestContext(event)), { headers, body });
  },
});

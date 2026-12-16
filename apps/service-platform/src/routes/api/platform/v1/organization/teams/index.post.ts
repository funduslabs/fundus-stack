import { jsonApiMediaType } from "@fundusstack/server";
import {
  readValidatedHeaders,
  readValidatedQuery,
  readValidatedRequestBody,
} from "../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import {
  idempotency,
  operationMiddleware,
  operationResponses,
} from "../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import {
  createTeamHandler,
  createTeamHeadersSchema,
  teamsCreateDocumentSchema,
  teamsDocumentSchema,
} from "../../../../../../modules/directory/index.ts";
import { emptyQuerySchema } from "../../../../../../shared/schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createTeam",
    tags: ["teams"],
    summary: "Create a team",
    description:
      "`relationships.parent` makes it a subteam; an unknown parent is 422. An `externalId` another team has is 409 `external_id_taken`. Without `platform.manage_teams` the collection is 404. Roles and permissions of a parent team reach a subteam's members only where their assignment sets `includeSubteams`.",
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
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-permission": "platform.manage_teams",
    "x-fundus-events": ["platform.team.created"],
  },
});

/** `POST /organization/teams`: Create a team. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "createTeam",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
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
    return createTeamHandler(readRequestContext(event), { headers, body });
  },
});

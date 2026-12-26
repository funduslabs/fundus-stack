import {
  JSON_API_MEDIA_TYPE,
  readValidatedPath,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../../services/readRequestContext.ts";
import { addTeamPermissionsHandler } from "../../../../../../../../modules/directory/services/addTeamPermissionsHandler.ts";
import { addTeamPermissionsPathSchema } from "../../../../../../../../modules/directory/schemas/addTeamPermissionsPathSchema.ts";
import { emptyQuerySchema } from "../../../../../../../../schemas/emptyQuerySchema.ts";
import { permissionLinkageDocumentSchema } from "../../../../../../../../schemas/permissionLinkageDocumentSchema.ts";
import { ACCESS_OPERATIONS } from "../../../../../../../../modules/access/services/ACCESS_OPERATIONS.ts";

defineRouteMeta({
  openAPI: {
    operationId: "addTeamPermissions",
    tags: ["teams"],
    summary: "Give permissions to a team",
    description:
      "Adds permissions additively; nothing is ever revoked by another assignment. Needs every permission the permissions confer (403 `permission_not_held`). Giving a product permission needs the product to be enabled for the organization (409 `product_not_enabled`). A people-only permission is for users only (422 `people_only_permission`); a team gets it through a role. `meta.shouldIncludeSubteams: true` also gives it to the members of every subteam, at any depth; without it only the team's direct members gain it. Posting a linkage that already exists updates its `meta`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/PermissionLinkageDocument" } },
      },
    },
    responses: {
      "204": { $ref: "#/components/responses/NoContent" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_access",
    "x-fundus-events": ["platform.permission.assigned"],
  },
});

/** `POST /organization/teams/{id}/relationships/permissions`: Give permissions to a team. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "addTeamPermissions",
      security: [["productJwt"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, addTeamPermissionsPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: permissionLinkageDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await addTeamPermissionsHandler(context.value, {
      path: path.value,
      body: body.value,
      access: ACCESS_OPERATIONS,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

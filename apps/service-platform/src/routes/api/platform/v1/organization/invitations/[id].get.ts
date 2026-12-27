import {
  JSON_API_MEDIA_TYPE,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { getInvitationHandler } from "../../../../../../modules/directory/services/getInvitationHandler.ts";
import { getInvitationPathSchema } from "../../../../../../modules/directory/schemas/getInvitationPathSchema.ts";
import { getInvitationQuerySchema } from "../../../../../../modules/directory/schemas/getInvitationQuerySchema.ts";
import { invitationsDocumentSchema } from "../../../../../../modules/directory/schemas/invitationsDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getInvitation",
    tags: ["invitations"],
    summary: "Get an invitation",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      {
        name: "include",
        in: "query",
        schema: { type: "string" },
        description: "Relationships: `invitedBy`, `user`.",
      },
      { name: "fields[invitations]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/InvitationsDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_users",
  },
});

/** `GET /organization/invitations/{id}`: Get an invitation. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getInvitation",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: invitationsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, getInvitationPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: getInvitationQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await getInvitationHandler(context.value, { path: path.value, query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

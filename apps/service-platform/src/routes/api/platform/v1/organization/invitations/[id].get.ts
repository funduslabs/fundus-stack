import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath, readValidatedQuery } from "../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../http/middlewares/operationMiddleware.ts";
import { operationResponses } from "../../../../../../http/middlewares/operationResponses.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import { getInvitationHandler } from "../../../../../../modules/directory/handlers/getInvitationHandler.ts";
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
      "200": { contentType: jsonApiMediaType, schema: invitationsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, getInvitationPathSchema);
    const query = await readValidatedQuery(event, { schema: getInvitationQuerySchema });
    return getInvitationHandler(readRequestContext(event), { path, query });
  },
});

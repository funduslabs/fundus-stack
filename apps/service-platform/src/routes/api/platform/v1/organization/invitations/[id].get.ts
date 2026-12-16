import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath, readValidatedQuery } from "../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import {
  getInvitationHandler,
  getInvitationPathSchema,
  getInvitationQuerySchema,
  invitationsDocumentSchema,
} from "../../../../../../modules/directory/index.ts";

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
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-permission": "platform.manage_users",
  },
});

/** `GET /organization/invitations/{id}`: Get an invitation. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getInvitation",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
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

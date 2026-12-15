import { readValidatedPath, readValidatedQuery } from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../../../http/readRequestContext.ts";
import {
  revokeUserTokenHandler,
  revokeUserTokenPathSchema,
} from "../../../../../../../../modules/identity/index.ts";
import { emptyQuerySchema } from "../../../../../../../../shared/schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "revokeUserToken",
    tags: ["users"],
    summary: "Revoke a personal access token",
    description:
      "Revokes the token at once (`platform.token.revoked`, reason `revoked`). Users revoke their own; admins with `platform.manage_users` revoke anyone's. An unknown or revoked token is 404.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { name: "tokenId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
    ],
    responses: {
      "204": { $ref: "#/components/responses/NoContent" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-permission": "user#manage_credentials",
    "x-fundus-events": ["platform.token.revoked"],
  },
});

/** `DELETE /organization/users/{id}/tokens/{tokenId}`: Revoke a personal access token. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "revokeUserToken",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, revokeUserTokenPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    return revokeUserTokenHandler(readRequestContext(event), { path });
  },
});

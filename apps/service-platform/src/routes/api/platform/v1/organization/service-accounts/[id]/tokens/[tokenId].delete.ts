import { readValidatedPath, readValidatedQuery } from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../../../http/readRequestContext.ts";
import {
  revokeServiceAccountTokenHandler,
  revokeServiceAccountTokenPathSchema,
} from "../../../../../../../../modules/identity/index.ts";
import { emptyQuerySchema } from "../../../../../../../../shared/schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "revokeServiceAccountToken",
    tags: ["service-accounts"],
    summary: "Revoke a service-account token",
    description:
      "Revokes the token at once (`platform.token.revoked`, reason `revoked`). An unknown or revoked token is 404.",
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
    "x-fundus-permission": "platform.manage_service_accounts",
    "x-fundus-events": ["platform.token.revoked"],
  },
});

/** `DELETE /organization/service-accounts/{id}/tokens/{tokenId}`: Revoke a service-account token. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "revokeServiceAccountToken",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, revokeServiceAccountTokenPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    return revokeServiceAccountTokenHandler(readRequestContext(event), { path });
  },
});

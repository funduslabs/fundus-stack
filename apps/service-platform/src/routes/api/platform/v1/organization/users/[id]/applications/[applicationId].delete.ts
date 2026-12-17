import { readValidatedPath, readValidatedQuery } from "../../../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../../../http/readRequestContext.ts";
import {
  revokeUserApplicationHandler,
  revokeUserApplicationPathSchema,
} from "../../../../../../../../modules/oauth/index.ts";
import { emptyQuerySchema } from "../../../../../../../../shared/schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "revokeUserApplication",
    tags: ["users"],
    summary: "Revoke an application's access and its tokens",
    description:
      "Revokes the user's consents for this application in every product, and its access and refresh tokens, at once. The application must ask for consent again. Blocking an application for the whole organization is `PATCH /organization/applications/{id}`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { name: "applicationId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
    ],
    responses: {
      "204": { $ref: "#/components/responses/NoContent" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-credential": "forwarded",
    "x-fundus-permission": "user#manage_credentials",
    "x-fundus-events": ["platform.authorized_application.revoked"],
  },
});

/** `DELETE /organization/users/{id}/applications/{applicationId}`: Revoke an application's access and its tokens. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "revokeUserApplication",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, revokeUserApplicationPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    return revokeUserApplicationHandler(readRequestContext(event), { path });
  },
});

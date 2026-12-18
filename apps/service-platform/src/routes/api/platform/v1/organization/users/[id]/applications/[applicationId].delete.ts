import { readValidatedHeaders } from "../../../../../../../../services/readValidatedHeaders.ts";
import { readValidatedPath } from "../../../../../../../../services/readValidatedPath.ts";
import { readValidatedQuery } from "../../../../../../../../services/readValidatedQuery.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../../services/readRequestContext.ts";
import { revokeUserApplicationHandler } from "../../../../../../../../modules/identity/services/revokeUserApplicationHandler.ts";
import { revokeUserApplicationHeadersSchema } from "../../../../../../../../modules/identity/schemas/revokeUserApplicationHeadersSchema.ts";
import { revokeUserApplicationPathSchema } from "../../../../../../../../modules/identity/schemas/revokeUserApplicationPathSchema.ts";
import { emptyQuerySchema } from "../../../../../../../../schemas/emptyQuerySchema.ts";
import { orThrowHttpError } from "../../../../../../../../services/orThrowHttpError.ts";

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
      { $ref: "#/components/parameters/IfMatchWhenSent" },
    ],
    responses: {
      "204": { $ref: "#/components/responses/NoContent" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-ends-access": true,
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
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, revokeUserApplicationPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, revokeUserApplicationHeadersSchema);
    return revokeUserApplicationHandler(orThrowHttpError(readRequestContext(event)), { path, headers });
  },
});

import {
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../../services/readRequestContext.ts";
import { deleteUserApplicationHandler } from "../../../../../../../../modules/identity/services/deleteUserApplicationHandler.ts";
import { deleteUserApplicationHeadersSchema } from "../../../../../../../../modules/identity/schemas/deleteUserApplicationHeadersSchema.ts";
import { deleteUserApplicationPathSchema } from "../../../../../../../../modules/identity/schemas/deleteUserApplicationPathSchema.ts";
import { emptyQuerySchema } from "../../../../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "deleteUserApplication",
    tags: ["users"],
    summary: "Revoke an application's access and its tokens",
    description:
      "Revokes the user's consents for this application in every product, and its access and refresh tokens, at once. The application must ask for consent again. Blocking an application for the whole organization is `PATCH /organization/applications/{id}`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { name: "userId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
      { $ref: "#/components/parameters/Id" },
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

/** `DELETE /organization/users/{userId}/authorized-applications/{id}`: Revoke an application's access and its tokens. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "deleteUserApplication",
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, deleteUserApplicationPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, deleteUserApplicationHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const result = await deleteUserApplicationHandler(context.value, {
      path: path.value,
      headers: headers.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

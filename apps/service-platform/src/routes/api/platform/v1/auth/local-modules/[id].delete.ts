import { readValidatedHeaders } from "../../../../../../services/readValidatedHeaders.ts";
import { readValidatedPath } from "../../../../../../services/readValidatedPath.ts";
import { readValidatedQuery } from "../../../../../../services/readValidatedQuery.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { deleteLocalModuleHandler } from "../../../../../../modules/registry/services/deleteLocalModuleHandler.ts";
import { deleteLocalModuleHeadersSchema } from "../../../../../../modules/registry/schemas/deleteLocalModuleHeadersSchema.ts";
import { deleteLocalModulePathSchema } from "../../../../../../modules/registry/schemas/deleteLocalModulePathSchema.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";
import { orThrowHttpError } from "../../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "deleteLocalModule",
    tags: ["local-modules"],
    summary: "Delete a local module",
    description:
      "Removes the local module of the signed-in user; another user's module is 404. Needs `platform.develop_modules`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IfMatch" }],
    responses: {
      "204": { $ref: "#/components/responses/NoContent" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "428": { $ref: "#/components/responses/PreconditionRequired" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.develop_modules",
    "x-fundus-events": [],
  },
});

/** `DELETE /auth/local-modules/{id}`: Delete a local module. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "deleteLocalModule",
      security: [["productJwt"]],
    }),
    operationResponses({ "204": {} }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, deleteLocalModulePathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, deleteLocalModuleHeadersSchema);
    return deleteLocalModuleHandler(orThrowHttpError(readRequestContext(event)), { path, headers });
  },
});

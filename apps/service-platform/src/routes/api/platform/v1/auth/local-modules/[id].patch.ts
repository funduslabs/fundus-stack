import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedHeaders } from "../../../../../../services/readValidatedHeaders.ts";
import { readValidatedPath } from "../../../../../../services/readValidatedPath.ts";
import { readValidatedQuery } from "../../../../../../services/readValidatedQuery.ts";
import { readValidatedRequestBody } from "../../../../../../services/readValidatedRequestBody.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { localModulesDocumentSchema } from "../../../../../../modules/registry/schemas/localModulesDocumentSchema.ts";
import { localModulesUpdateDocumentSchema } from "../../../../../../modules/registry/schemas/localModulesUpdateDocumentSchema.ts";
import { updateLocalModuleHandler } from "../../../../../../modules/registry/services/updateLocalModuleHandler.ts";
import { updateLocalModuleHeadersSchema } from "../../../../../../modules/registry/schemas/updateLocalModuleHeadersSchema.ts";
import { updateLocalModulePathSchema } from "../../../../../../modules/registry/schemas/updateLocalModulePathSchema.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";
import { orThrowHttpError } from "../../../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "updateLocalModule",
    tags: ["local-modules"],
    summary: "Change, switch on or switch off a local module",
    description:
      "Changes the address `url` or switches the module on or off with `enabled`; the slug never changes. `url` follows the rules of entering a module (422). The module is the signed-in user's: another user's is 404. Needs `platform.develop_modules`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IfMatch" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": {
          schema: { $ref: "#/components/schemas/LocalModulesUpdateDocument" },
        },
      },
    },
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/LocalModulesDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "428": { $ref: "#/components/responses/PreconditionRequired" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.develop_modules",
    "x-fundus-events": [],
  },
});

/** `PATCH /auth/local-modules/{id}`: Change, disable or enable a local module. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "updateLocalModule",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: localModulesDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, updateLocalModulePathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, updateLocalModuleHeadersSchema);
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: localModulesUpdateDocumentSchema,
    });
    return updateLocalModuleHandler(orThrowHttpError(readRequestContext(event)), { path, headers, body });
  },
});

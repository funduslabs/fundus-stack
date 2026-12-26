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
import { localModulesDocumentSchema } from "../../../../../../modules/registry/schemas/localModulesDocumentSchema.ts";
import { getLocalModuleHandler } from "../../../../../../modules/registry/services/getLocalModuleHandler.ts";
import { getLocalModulePathSchema } from "../../../../../../modules/registry/schemas/getLocalModulePathSchema.ts";
import { getLocalModuleQuerySchema } from "../../../../../../modules/registry/schemas/getLocalModuleQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getLocalModule",
    tags: ["local-modules"],
    summary: "Get a local module",
    description:
      "One local module of the signed-in user, with the `ETag` a change or a deletion needs. Another user's module is 404. Needs `platform.develop_modules`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { name: "fields[local-modules]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/LocalModulesDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.develop_modules",
  },
});

/** `GET /auth/local-modules/{id}`: Get a local module. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getLocalModule",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: localModulesDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, getLocalModulePathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: getLocalModuleQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await getLocalModuleHandler(context.value, { path: path.value, query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

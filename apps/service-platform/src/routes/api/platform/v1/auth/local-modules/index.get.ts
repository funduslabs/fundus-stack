import { JSON_API_MEDIA_TYPE, readValidatedQuery, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { localModulesListDocumentSchema } from "../../../../../../modules/registry/schemas/localModulesListDocumentSchema.ts";
import { listLocalModulesHandler } from "../../../../../../modules/registry/services/listLocalModulesHandler.ts";
import { listLocalModulesQuerySchema } from "../../../../../../modules/registry/schemas/listLocalModulesQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listLocalModules",
    tags: ["local-modules"],
    summary: "List local modules",
    description:
      "Needs `platform.develop_modules`. Only the signed-in user's modules. Default order: by slug.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      {
        name: "sort",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated, `-` for descending. Fields: `slug`, `createdAt`.",
      },
      { name: "fields[local-modules]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": {
            schema: { $ref: "#/components/schemas/LocalModulesListDocument" },
          },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.develop_modules",
  },
});

/** `GET /auth/local-modules`: List local modules. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listLocalModules",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: localModulesListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: listLocalModulesQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await listLocalModulesHandler(context.value, { query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

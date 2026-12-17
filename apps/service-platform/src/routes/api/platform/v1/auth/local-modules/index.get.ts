import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedQuery } from "../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../http/middlewares/operationMiddleware.ts";
import { operationResponses } from "../../../../../../http/middlewares/operationResponses.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import { localModulesListDocumentSchema } from "../../../../../../modules/registry/schemas/localModulesListDocumentSchema.ts";
import { listLocalModulesHandler } from "../../../../../../modules/registry/handlers/listLocalModulesHandler.ts";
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
      "200": { contentType: jsonApiMediaType, schema: localModulesListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const query = await readValidatedQuery(event, { schema: listLocalModulesQuerySchema });
    return listLocalModulesHandler(readRequestContext(event), { query });
  },
});

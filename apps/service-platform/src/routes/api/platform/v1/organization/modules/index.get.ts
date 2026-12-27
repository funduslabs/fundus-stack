import { JSON_API_MEDIA_TYPE, readValidatedQuery, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { listModulesHandler } from "../../../../../../modules/registry/services/listModulesHandler.ts";
import { listModulesQuerySchema } from "../../../../../../modules/registry/schemas/listModulesQuerySchema.ts";
import { modulesListDocumentSchema } from "../../../../../../modules/registry/schemas/modulesListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listModules",
    tags: ["modules"],
    summary: "List the modules of the user interface",
    description:
      "Every module the host loads for the organization, in one list in a fixed order: first the modules of the installation (products and extensions whose configuration names a module address) that are enabled for the organization, in the order of the configuration, then the active customer modules in the order of their registration. Where an extension point takes only one plugin, the first module in this order wins. A product that is not enabled and a customer module that is switched off are missing. Each module has the slug as `id`; its address is not part of the list, because the browser loads a module only through the module proxy. Needs `platform.view_directory`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      {
        name: "sort",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated, `-` for descending. Fields: `position`.",
      },
      { name: "fields[modules]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ModulesListDocument" } },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.view_directory",
  },
});

/** `GET /organization/modules`: List the modules of the user interface. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listModules",
      security: [["productJwt"]],
    }),
    operationResponses({ "200": { contentType: JSON_API_MEDIA_TYPE, schema: modulesListDocumentSchema } }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: listModulesQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await listModulesHandler(context.value, { query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

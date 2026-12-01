import {
  jsonApiMediaType,
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  readValidatedRequestBody,
} from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../http/readRequestContext.ts";
import {
  tenantsUpdateDocumentSchema,
  updateTenantHandler,
  updateTenantHeadersSchema,
  updateTenantPathSchema,
} from "../../../../../modules/tenancy/index.ts";
import { emptyQuerySchema } from "../../../../../shared/schemas/emptyQuerySchema.ts";
import { tenantsDocumentSchema } from "../../../../../shared/schemas/tenantsDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "updateTenant",
    tags: ["operator"],
    summary: "Rename, suspend or reactivate a tenant",
    description:
      "Operators change `name` and `status`; `defaultLocale` and `settings` stay with the tenant's admins (422 with `source.pointer`). While a tenant is `suspended`, its origin answers 404 to every request, including sign-in and the proxy, and products get no credential for it; its data stays and reactivating restores everything.",
    servers: [
      {
        url: "https://{baseHost}",
        description:
          "Base host (`platform.baseUrl` in `single` mode, `platform.baseDomain` in `multi`): no tenant; operators sign in and work here. In `single` mode it is also the tenant host.",
        variables: { baseHost: { default: "example.com" } },
      },
    ],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IfMatch" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/TenantsUpdateDocument" } },
      },
    },
    responses: {
      "200": {
        description: "OK",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/TenantsDocument" } } },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "404": { $ref: "#/components/responses/NotFound" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "428": { $ref: "#/components/responses/PreconditionRequired" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ operatorSession: [] }],
    "x-fundus-permission": "operator",
    "x-fundus-events": ["tenant.updated"],
  },
});

/** `PATCH /tenants/{id}`: Rename, suspend or reactivate a tenant. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "updateTenant",
      servers: ["baseHost"],
      security: [["operatorSession"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: tenantsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, updateTenantPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, updateTenantHeadersSchema);
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: tenantsUpdateDocumentSchema,
    });
    return updateTenantHandler(readRequestContext(event), { path, headers, body });
  },
});

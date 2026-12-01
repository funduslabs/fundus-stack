import { jsonApiMediaType, readValidatedPath, readValidatedQuery } from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../../http/readRequestContext.ts";
import {
  getTenantLicenseHandler,
  getTenantLicensePathSchema,
  getTenantLicenseQuerySchema,
} from "../../../../../../../modules/operator/index.ts";
import { licensesDocumentSchema } from "../../../../../../../shared/schemas/licensesDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getTenantLicense",
    tags: ["operator"],
    summary: "Get a tenant's license",
    servers: [
      {
        url: "https://{baseHost}",
        description:
          "Base host (`platform.baseUrl` in `single` mode, `platform.baseDomain` in `multi`): no tenant; operators sign in and work here. In `single` mode it is also the tenant host.",
        variables: { baseHost: { default: "example.com" } },
      },
    ],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { name: "licenseId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
      { name: "include", in: "query", schema: { type: "string" }, description: "Relationships: `product`." },
      { name: "fields[licenses]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/LicensesDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ operatorSession: [] }],
    "x-fundus-permission": "operator",
  },
});

/** `GET /tenants/{id}/licenses/{licenseId}`: Get a tenant's license. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getTenantLicense",
      servers: ["baseHost"],
      security: [["operatorSession"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: licensesDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, getTenantLicensePathSchema);
    const query = await readValidatedQuery(event, { schema: getTenantLicenseQuerySchema });
    return getTenantLicenseHandler(readRequestContext(event), { path, query });
  },
});

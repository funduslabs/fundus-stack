import { jsonApiMediaType, readValidatedPath, readValidatedQuery } from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../../http/readRequestContext.ts";
import {
  listTenantLicensesHandler,
  listTenantLicensesPathSchema,
} from "../../../../../../../modules/operator/index.ts";
import { listTenantLicensesQuerySchema } from "../../../../../../../modules/registry/index.ts";
import { licensesListDocumentSchema } from "../../../../../../../shared/schemas/licensesListDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listTenantLicenses",
    tags: ["operator"],
    summary: "List a tenant's licenses",
    description: "An unknown tenant has no licenses (an empty list).",
    servers: [
      {
        url: "https://{baseHost}",
        description:
          "Base host (`platform.baseUrl` in `single` mode, `platform.baseDomain` in `multi`): no tenant; operators sign in and work here. In `single` mode it is also the tenant host.",
        variables: { baseHost: { default: "example.com" } },
      },
    ],
    parameters: [
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      {
        name: "filter[product]",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated values match any.",
      },
      {
        name: "filter[status]",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated values match any.",
      },
      {
        name: "filter[source]",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated values match any.",
      },
      {
        name: "sort",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated, `-` for descending. Fields: `createdAt`.",
      },
      { name: "include", in: "query", schema: { type: "string" }, description: "Relationships: `product`." },
      { name: "fields[licenses]", in: "query", schema: { type: "string" } },
      { $ref: "#/components/parameters/Id" },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/LicensesListDocument" } },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ operatorSession: [] }],
    "x-fundus-permission": "operator",
  },
});

/** `GET /tenants/{id}/licenses`: List a tenant's licenses. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listTenantLicenses",
      servers: ["baseHost"],
      security: [["operatorSession"]],
    }),
    operationResponses({ "200": { contentType: jsonApiMediaType, schema: licensesListDocumentSchema } }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, listTenantLicensesPathSchema);
    const query = await readValidatedQuery(event, { schema: listTenantLicensesQuerySchema });
    return listTenantLicensesHandler(readRequestContext(event), { path, query });
  },
});

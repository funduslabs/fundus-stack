import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedPath, readValidatedQuery } from "../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import {
  customerServicesDocumentSchema,
  getCustomerServiceHandler,
  getCustomerServicePathSchema,
  getCustomerServiceQuerySchema,
} from "../../../../../../modules/registry/index.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getCustomerService",
    tags: ["customer-services"],
    summary: "Get a customer service",
    description: "Needs `platform.manage_services`. A service of another organization is 404.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { name: "fields[customer-services]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/CustomerServicesDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-permission": "platform.manage_services",
  },
});

/** `GET /organization/customer-services/{id}`: Get a customer service. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getCustomerService",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: customerServicesDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, getCustomerServicePathSchema);
    const query = await readValidatedQuery(event, { schema: getCustomerServiceQuerySchema });
    return getCustomerServiceHandler(readRequestContext(event), { path, query });
  },
});

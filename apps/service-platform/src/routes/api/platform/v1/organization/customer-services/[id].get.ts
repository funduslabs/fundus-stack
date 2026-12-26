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
import { customerServicesDocumentSchema } from "../../../../../../modules/registry/schemas/customerServicesDocumentSchema.ts";
import { getCustomerServiceHandler } from "../../../../../../modules/registry/services/getCustomerServiceHandler.ts";
import { getCustomerServicePathSchema } from "../../../../../../modules/registry/schemas/getCustomerServicePathSchema.ts";
import { getCustomerServiceQuerySchema } from "../../../../../../modules/registry/schemas/getCustomerServiceQuerySchema.ts";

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
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_services",
  },
});

/** `GET /organization/customer-services/{id}`: Get a customer service. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getCustomerService",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: customerServicesDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, getCustomerServicePathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: getCustomerServiceQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await getCustomerServiceHandler(context.value, { path: path.value, query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

import { JSON_API_MEDIA_TYPE, readValidatedQuery, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { customerServicesListDocumentSchema } from "../../../../../../modules/registry/schemas/customerServicesListDocumentSchema.ts";
import { listCustomerServicesHandler } from "../../../../../../modules/registry/services/listCustomerServicesHandler.ts";
import { listCustomerServicesQuerySchema } from "../../../../../../modules/registry/schemas/listCustomerServicesQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "listCustomerServices",
    tags: ["customer-services"],
    summary: "List customer services",
    description: "Needs `platform.manage_services`. Default order: by slug.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      { $ref: "#/components/parameters/PageSize" },
      { $ref: "#/components/parameters/PageAfter" },
      { $ref: "#/components/parameters/PageBefore" },
      {
        name: "filter[status]",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated values match any.",
      },
      {
        name: "sort",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated, `-` for descending. Fields: `slug`, `createdAt`.",
      },
      { name: "fields[customer-services]", in: "query", schema: { type: "string" } },
    ],
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": {
            schema: { $ref: "#/components/schemas/CustomerServicesListDocument" },
          },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_services",
  },
});

/** `GET /organization/customer-services`: List customer services. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "listCustomerServices",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: customerServicesListDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: listCustomerServicesQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await listCustomerServicesHandler(context.value, { query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

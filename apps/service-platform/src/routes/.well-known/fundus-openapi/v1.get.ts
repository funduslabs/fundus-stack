import { describeOperation } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { z } from "zod";
import document from "../../../../openapi/v1.json" with { type: "json" };
import { operationResponses } from "../../../services/operationResponses.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getOpenApiDocument",
    tags: ["system"],
    summary: "The OpenAPI document of version 1 of this API",
    description:
      "The OpenAPI document of `/api/platform/v1`, as committed in `openapi/v1.json` and built into the service. The gateway reads from it which operations are public and their path templates. Served on the operator address, the address of every tenant and the internal service address, before authentication; through `service-gateway` it counts against the rate limit of the client address (`429`).",
    servers: [
      { url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } },
      {
        url: "https://{operatorHost}",
        description: "Operator address and the internal service address.",
        variables: { operatorHost: { default: "example.com" } },
      },
    ],
    responses: {
      "200": {
        description: "OK",
        headers: { "Cache-Control": { $ref: "#/components/headers/NoStore" } },
        content: {
          "application/json": {
            schema: {
              type: "object",
              required: ["openapi", "info", "paths"],
              properties: {
                openapi: { type: "string", examples: ["3.1.0"] },
                info: { type: "object" },
                paths: { type: "object" },
              },
            },
          },
        },
      },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [],
    "x-fundus-permission": "public",
    "x-fundus-protocol": "fundus-openapi",
  },
});

/** The parts of the document that every OpenAPI document has. */
const openApiDocumentSchema = z.looseObject({
  openapi: z.string(),
  info: z.looseObject({}),
  paths: z.looseObject({}),
});

/** `GET /.well-known/fundus-openapi/v1`: the OpenAPI document of version 1. */
export default defineHandler({
  middleware: [
    describeOperation({ operationId: "getOpenApiDocument" }),
    operationResponses({
      "200": {
        contentType: "application/json",
        schema: openApiDocumentSchema,
        headers: ["Cache-Control"],
      },
    }),
  ],
  handler: () => ({ status: 200, document, headers: { "cache-control": "no-store" } }),
});

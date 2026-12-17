import { jsonApiMediaType } from "@fundusstack/server";
import {
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  readValidatedRequestBody,
} from "../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../http/middlewares/operationMiddleware.ts";
import { operationResponses } from "../../../../../http/middlewares/operationResponses.ts";
import { readRequestContext } from "../../../../../http/readRequestContext.ts";
import { gatewayRoutePathSchema } from "../../../../../modules/registry/schemas/gatewayRoutePathSchema.ts";
import { gatewayRoutesDocumentSchema } from "../../../../../modules/registry/schemas/gatewayRoutesDocumentSchema.ts";
import { gatewayRoutesUpdateDocumentSchema } from "../../../../../modules/registry/schemas/gatewayRoutesUpdateDocumentSchema.ts";
import { updateGatewayRouteHandler } from "../../../../../modules/registry/handlers/updateGatewayRouteHandler.ts";
import { updateGatewayRouteHeadersSchema } from "../../../../../modules/registry/schemas/updateGatewayRouteHeadersSchema.ts";
import { emptyQuerySchema } from "../../../../../shared/schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "updateGatewayRoute",
    tags: ["gateway-routes"],
    summary: "Change, switch on or switch off a gateway route of the calling service",
    description:
      "Changes `url`, `certificateAuthority` (`null`: a public authority) or `isEnabled`; the target never changes. The gateway takes the change with the next call, without a restart: a route that is off answers 404 there. `url` and `certificateAuthority` follow the rules of registering a route (422). Only with the credential of a service (403); a route of another service is 404.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IfMatch" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": {
          schema: { $ref: "#/components/schemas/GatewayRoutesUpdateDocument" },
        },
      },
    },
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/GatewayRoutesDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "428": { $ref: "#/components/responses/PreconditionRequired" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "self",
    "x-fundus-events": ["platform.gateway_route.updated"],
  },
});

/** `PATCH /gateway-routes/{id}`: Change, switch on or switch off a gateway route of the calling service. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "updateGatewayRoute",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: gatewayRoutesDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, gatewayRoutePathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, updateGatewayRouteHeadersSchema);
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: gatewayRoutesUpdateDocumentSchema,
    });
    return updateGatewayRouteHandler(readRequestContext(event), { path, headers, body });
  },
});

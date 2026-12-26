import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../services/idempotency.ts";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { createGatewayRouteHandler } from "../../../../../modules/registry/services/createGatewayRouteHandler.ts";
import { createGatewayRouteHeadersSchema } from "../../../../../modules/registry/schemas/createGatewayRouteHeadersSchema.ts";
import { gatewayRoutesCreateDocumentSchema } from "../../../../../modules/registry/schemas/gatewayRoutesCreateDocumentSchema.ts";
import { gatewayRoutesDocumentSchema } from "../../../../../modules/registry/schemas/gatewayRoutesDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createGatewayRoute",
    tags: ["gateway-routes"],
    summary: "Register a gateway route of the calling service",
    description:
      "Opens a target outside the installation to the signed-in callers of the organization at `/api/<slug>/v1/proxy/<target>/…`, where `<slug>` is always the service whose credential makes the call (client credentials grant, `audience` `platform`); any other credential is 403. The gateway forwards such a call to `url` over mTLS with the client certificate of the organization and a JWT whose `aud` is `<slug>/<target>`, and checks no permission: the target must verify the JWT. The route is off unless `isEnabled` is `true`. `target` is unique per service (409 `conflict`) and never changes. `url` must be `https` without user name, password, query or fragment, and `certificateAuthority`, when given, the PEM of the certificate authority of the target's server certificate; without it a public authority must have issued it. Otherwise 422 with `source.pointer`.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/IdempotencyKey" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": {
          schema: { $ref: "#/components/schemas/GatewayRoutesCreateDocument" },
        },
      },
    },
    responses: {
      "201": {
        description: "Created",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/GatewayRoutesDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "409": { $ref: "#/components/responses/Conflict" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "self",
    "x-fundus-events": ["platform.gateway_route.created"],
  },
});

/** `POST /gateway-routes`: Register a gateway route of the calling service. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "createGatewayRoute",
      security: [["productJwt"]],
    }),
    idempotency(),
    operationResponses({
      "201": { contentType: JSON_API_MEDIA_TYPE, schema: gatewayRoutesDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, createGatewayRouteHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: gatewayRoutesCreateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await createGatewayRouteHandler(context.value, {
      headers: headers.value,
      body: body.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

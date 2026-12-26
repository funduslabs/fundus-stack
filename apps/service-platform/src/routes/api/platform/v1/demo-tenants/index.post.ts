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
import { createDemoTenantHandler } from "../../../../../modules/tenancy/services/createDemoTenantHandler.ts";
import { createDemoTenantHeadersSchema } from "../../../../../modules/tenancy/schemas/createDemoTenantHeadersSchema.ts";
import { demoTenantsCreateDocumentSchema } from "../../../../../modules/tenancy/schemas/demoTenantsCreateDocumentSchema.ts";
import { demoTenantsDocumentSchema } from "../../../../../modules/tenancy/schemas/demoTenantsDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../schemas/emptyQuerySchema.ts";
import { ACCESS_OPERATIONS } from "../../../../../modules/access/services/ACCESS_OPERATIONS.ts";
import { DIRECTORY_OPERATIONS } from "../../../../../modules/directory/services/DIRECTORY_OPERATIONS.ts";
import { IDENTITY_OPERATIONS } from "../../../../../modules/identity/services/IDENTITY_OPERATIONS.ts";
import { REGISTRY_OPERATIONS } from "../../../../../modules/registry/services/REGISTRY_OPERATIONS.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createDemoTenant",
    tags: ["demos"],
    summary: "Create a demo to fill with example data",
    description:
      "Creates a tenant that is marked as a demo, never another one, at `<slug>.<demos.baseDomain>` (`<slug>.<baseDomain>` without `platform.demos.baseDomain`), with the products of `platform.demos.products`. It starts in the phase `filling` with an invented owner (`exampleOwner`), an active user whose address must be at a domain reserved for examples (`example.com`, RFC 2606; 422 otherwise); no mail is sent. While it is `filling`, the token endpoint gives the service a JWT for any of its invented people (`jwt-bearer`, valid 15 seconds), and a new user or invitation with a real address is 422. A slug or address that is taken, whoever has it, is 409 `slug_taken`, an address the installation reserves 409 `host_reserved`. `Idempotency-Key` is required: the same request again answers the same demo. Only for the service that manages the demos (`platform.demos.service`); without it the operation is 404.",
    servers: [
      {
        url: "https://{internalHost}",
        description:
          "Internal address (`platform.internalAddress`): only services of the installation reach it, with their client certificate. At every other address the operation is 404.",
        variables: { internalHost: { default: "fundus-platform:3000" } },
      },
    ],
    parameters: [{ $ref: "#/components/parameters/IdempotencyKeyRequired" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/DemoTenantsCreateDocument" } },
      },
    },
    responses: {
      "201": {
        description: "Created",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/DemoTenantsDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "422": { $ref: "#/components/responses/Unprocessable" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "demos",
    "x-fundus-events": [
      "platform.tenant.created",
      "platform.tenant.ready",
      "platform.role.created",
      "platform.product.enabled",
      "platform.user.created",
      "platform.role.assigned",
    ],
  },
});

/** `POST /demo-tenants`: Create a demo to fill with example data. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "createDemoTenant",
      security: [["productJwt"]],
      permission: "demos",
    }),
    idempotency(),
    operationResponses({
      "201": { contentType: JSON_API_MEDIA_TYPE, schema: demoTenantsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, createDemoTenantHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: demoTenantsCreateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await createDemoTenantHandler(context.value, {
      document: body.value,
      operations: {
        directory: DIRECTORY_OPERATIONS,
        access: ACCESS_OPERATIONS,
        registry: REGISTRY_OPERATIONS,
        identity: IDENTITY_OPERATIONS,
      },
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

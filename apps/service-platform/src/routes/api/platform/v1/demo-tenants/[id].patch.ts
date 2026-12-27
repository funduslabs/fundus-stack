import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { updateDemoTenantHandler } from "../../../../../modules/tenancy/services/updateDemoTenantHandler.ts";
import { updateDemoTenantHeadersSchema } from "../../../../../modules/tenancy/schemas/updateDemoTenantHeadersSchema.ts";
import { updateDemoTenantPathSchema } from "../../../../../modules/tenancy/schemas/updateDemoTenantPathSchema.ts";
import { demoTenantsUpdateDocumentSchema } from "../../../../../modules/tenancy/schemas/demoTenantsUpdateDocumentSchema.ts";
import { demoTenantsDocumentSchema } from "../../../../../modules/tenancy/schemas/demoTenantsDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../schemas/emptyQuerySchema.ts";
import { ACCESS_OPERATIONS } from "../../../../../modules/access/services/ACCESS_OPERATIONS.ts";
import { DIRECTORY_OPERATIONS } from "../../../../../modules/directory/services/DIRECTORY_OPERATIONS.ts";
import { IDENTITY_OPERATIONS } from "../../../../../modules/identity/services/IDENTITY_OPERATIONS.ts";
import { REGISTRY_OPERATIONS } from "../../../../../modules/registry/services/REGISTRY_OPERATIONS.ts";

defineRouteMeta({
  openAPI: {
    operationId: "updateDemoTenant",
    tags: ["demos"],
    summary: "Suspend, reactivate, delete, extend or hand over a demo",
    description:
      "A tenant that is no demo is 404, like one that does not exist, and nothing about it changes. `status` follows the rules for operators (`updateTenant`), the final deletion included; `expiresAt` moves the end date to another one in the future.\n\n`phase` goes only forward (409 otherwise). `closing` ends the filling: it ends every session, OAuth grant, token, delegation and credential of the demo, a request that is still running is refused (409), and from the answer on nobody acts in the demo and the service gets no JWT for anyone in it. Repeating `closing` applies what is left of it. No sooner than 30 seconds later (`handOverAllowedAt`, 409 before), when the last one has expired, `handed_over` together with `owner` and `expiresAt` hands the demo over: in one transaction it takes every administrative role and permission from the invented people, creates `owner` as an active user without any mail and makes it the only owner. `owner` needs a real address. An answer of 503 `relationships_not_applied` to `closing` or `handed_over` means that the phase is stored, but its access rights are not applied yet: repeat the request with the current `ETag` until it is 200. A repeated `handed_over` with the same owner applies what is left; with another owner it is 409. `phase` and `status` do not change together (422). Only for the service that manages the demos (`platform.demos.service`); without it the operation is 404.",
    servers: [
      {
        url: "https://{internalHost}",
        description:
          "Internal address (`platform.internalAddress`): only services of the installation reach it, with their client certificate. At every other address the operation is 404.",
        variables: { internalHost: { default: "fundus-platform:3000" } },
      },
    ],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IfMatch" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/DemoTenantsUpdateDocument" } },
      },
    },
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/DemoTenantsDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "428": { $ref: "#/components/responses/PreconditionRequired" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "demos",
    "x-fundus-events": [
      "platform.tenant.updated",
      "platform.tenant.purge_due",
      "platform.session.revoked",
      "platform.authorized_application.revoked",
      "platform.delegation.revoked",
      "platform.service_account_credential.revoked",
      "platform.user.created",
      "platform.role.assigned",
      "platform.role.unassigned",
      "platform.permission.unassigned",
      "platform.role.updated",
    ],
  },
});

/** `PATCH /demo-tenants/{id}`: Suspend, reactivate, delete, extend or hand over a demo. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "updateDemoTenant",
      security: [["productJwt"]],
      permission: "demos",
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: demoTenantsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, updateDemoTenantPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, updateDemoTenantHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: demoTenantsUpdateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await updateDemoTenantHandler(context.value, {
      tenantId: path.value.id,
      document: body.value,
      ifMatch: headers.value["if-match"],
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

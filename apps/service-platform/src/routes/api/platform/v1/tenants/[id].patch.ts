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
import { tenantsUpdateDocumentSchema } from "../../../../../modules/tenancy/schemas/tenantsUpdateDocumentSchema.ts";
import { updateTenantHandler } from "../../../../../modules/tenancy/services/updateTenantHandler.ts";
import { updateTenantHeadersSchema } from "../../../../../modules/tenancy/schemas/updateTenantHeadersSchema.ts";
import { updateTenantPathSchema } from "../../../../../modules/tenancy/schemas/updateTenantPathSchema.ts";
import { emptyQuerySchema } from "../../../../../schemas/emptyQuerySchema.ts";
import { tenantsDocumentSchema } from "../../../../../schemas/tenantsDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "updateTenant",
    tags: ["operator"],
    summary: "Rename, suspend, reactivate or delete a tenant",
    description:
      "Operators change `name`, `status` and the `expiresAt` of a demo; `defaultLocale` and `settings` stay with the tenant's admins (422 with `source.pointer`). While a tenant is `suspended`, its origin answers 404 to every request, including sign-in and the proxy, and products get no credential for it; its sessions, tokens and OAuth authorisations end, its webhook deliveries wait, its data stays, and reactivating restores everything except what ended. A tenant that is still `setting_up` cannot be suspended or deleted: 409.\n\n`expiresAt` moves the end date of a demo to another date in the future (422 for a past one). Whether a tenant is a demo is set when it is created: another `isDemo` than the current one is 409 in both directions, and so is `expiresAt` for a tenant that is no demo. Reaching the date changes nothing by itself.\n\nDeleting takes two steps. `status: deletion_due` marks the tenant: it is shut like a suspended one and nothing is deleted. Nothing happens by itself; `status: suspended` cancels, and reactivating then restores everything except what ended. No sooner than 30 days after the mark, `status: being_deleted` starts the final deletion, which cannot be undone and cannot be changed afterwards (409): the platform emits `platform.tenant.purge_due`, shows in `unconfirmedServices` which services have not confirmed (`POST /deletion-confirmations`) and, only once every installed service has, deletes the relationships, keys and rows of the tenant. There is no way to delete without a confirmation. The tenant is then 404.",
    servers: [
      {
        url: "https://{operatorHost}",
        description:
          "Operator address (`platform.operatorAddress`): no tenant; operators sign in and work here.",
        variables: { operatorHost: { default: "example.com" } },
      },
    ],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IfMatch" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/TenantsUpdateDocument" } },
      },
    },
    responses: {
      "200": {
        description: "OK",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/TenantsDocument" } } },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "428": { $ref: "#/components/responses/PreconditionRequired" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "operator",
    "x-fundus-events": ["platform.tenant.updated", "platform.tenant.purge_due"],
  },
});

/** `PATCH /tenants/{id}`: Rename, suspend, reactivate or delete a tenant. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "updateTenant",
      security: [["productJwt"]],
      permission: "operator",
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: tenantsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, updateTenantPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, updateTenantHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: tenantsUpdateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await updateTenantHandler(context.value, {
      path: path.value,
      headers: headers.value,
      body: body.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

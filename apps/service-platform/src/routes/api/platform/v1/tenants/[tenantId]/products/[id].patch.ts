import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../../services/readRequestContext.ts";
import { tenantProductPathSchema } from "../../../../../../../modules/registry/schemas/tenantProductPathSchema.ts";
import { tenantProductsDocumentSchema } from "../../../../../../../modules/registry/schemas/tenantProductsDocumentSchema.ts";
import { tenantProductsUpdateDocumentSchema } from "../../../../../../../modules/registry/schemas/tenantProductsUpdateDocumentSchema.ts";
import { updateTenantProductHeadersSchema } from "../../../../../../../modules/registry/schemas/updateTenantProductHeadersSchema.ts";
import { updateTenantProductHandler } from "../../../../../../../modules/registry/services/updateTenantProductHandler.ts";
import { emptyQuerySchema } from "../../../../../../../schemas/emptyQuerySchema.ts";
import { assertTenantActive } from "../../../../../../../modules/tenancy/services/assertTenantActive.ts";
import { assertTenantChangeable } from "../../../../../../../modules/tenancy/services/assertTenantChangeable.ts";
import { readTenant } from "../../../../../../../modules/tenancy/services/readTenant.ts";

defineRouteMeta({
  openAPI: {
    operationId: "updateTenantProduct",
    tags: ["operator"],
    summary: "Enable or disable a product of a tenant, or delete the data of a disabled one",
    description:
      "`isEnabled: true` enables the product or enterprise extension for the tenant, `enabled: false` disables it. Disabling ends access at once: the gateway answers 404 and every permission of the product is denied. The data and the permissions of the product are kept for at least 30 days, and enabling it again restores them. Sending the current value changes nothing and emits no event. The event goes to the operators' history and, `platform.product.disabled` included, to the product it is about.\n\nNothing is deleted by itself. 30 days after the product was disabled (`finalDeletionAllowedAt`), `dataStatus: being_deleted` starts the final deletion of its data, only for an active tenant; it cannot be undone (409 before, while the product is enabled or when nothing waits to be deleted). The platform emits `platform.product.purge_due`, shows in `unconfirmedServices` whether the product still has to confirm (`POST /deletion-confirmations`) and only once it has, deletes the permissions and relationships of the product in the tenant. There is no way to delete without the confirmation, and until the data is deleted the product cannot be enabled again (409).",
    servers: [
      {
        url: "https://{operatorHost}",
        description:
          "Operator address (`platform.operatorAddress`): no tenant; operators sign in and work here.",
        variables: { operatorHost: { default: "example.com" } },
      },
    ],
    parameters: [
      { name: "tenantId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
      { name: "id", in: "path", required: true, schema: { type: "string" }, description: "Product slug." },
      { $ref: "#/components/parameters/IfMatch" },
    ],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/TenantProductsUpdateDocument" } },
      },
    },
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/TenantProductsDocument" } },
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
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "operator",
    "x-fundus-events": [
      "platform.product.enabled",
      "platform.product.disabled",
      "platform.product.purge_due",
    ],
  },
});

/** `PATCH /tenants/{tenantId}/products/{id}`: Enable or disable a product of a tenant, or delete the data of a disabled one. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "updateTenantProduct",
      security: [["productJwt"]],
      permission: "operator",
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: tenantProductsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const path = await readValidatedPath(event, tenantProductPathSchema);
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, updateTenantProductHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: tenantProductsUpdateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const tenant = await readTenant(context.value, { tenantId: path.value.tenantId });
    if (!tenant.isOk) throw toHttpError(tenant.error);
    const result = await updateTenantProductHandler(context.value, {
      path: path.value,
      headers: headers.value,
      body: body.value,
      assertChangeable: assertTenantChangeable,
      assertDeletable: assertTenantActive,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

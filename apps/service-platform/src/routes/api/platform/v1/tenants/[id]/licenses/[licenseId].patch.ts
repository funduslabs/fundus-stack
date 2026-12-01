import {
  jsonApiMediaType,
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  readValidatedRequestBody,
} from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../../http/readRequestContext.ts";
import {
  updateTenantLicenseHandler,
  updateTenantLicenseHeadersSchema,
  updateTenantLicensePathSchema,
} from "../../../../../../../modules/operator/index.ts";
import { emptyQuerySchema } from "../../../../../../../shared/schemas/emptyQuerySchema.ts";
import { licensesUpdateDocumentSchema } from "../../../../../../../shared/schemas/licensesUpdateDocumentSchema.ts";
import { licensesDocumentSchema } from "../../../../../../../shared/schemas/licensesDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "updateTenantLicense",
    tags: ["operator"],
    summary: "Change, suspend or lift the suspension of a license",
    description:
      "`status: suspended` switches access off until an operator lifts it with `status: active` (or `trial` while the trial runs; otherwise 409). `active` also converts a trial, withdraws a cancellation or renews an expired license, and `cancelled` works as for the organization (409 for an expired or suspended license). `pending` and `expired` are not set by hand (422). Operators may also change `plan`, `limits`, `trialEndsAt` and `endsAt` (`license.updated`); dates must lie in the future (422). When a trial or term ends, the platform expires the license (`license.expired`) and, once `dataRetainedUntil` passes, emits `license.data_purge_due`. Every event is also delivered to the tenant.",
    servers: [
      {
        url: "https://{baseHost}",
        description:
          "Base host (`platform.baseUrl` in `single` mode, `platform.baseDomain` in `multi`): no tenant; operators sign in and work here. In `single` mode it is also the tenant host.",
        variables: { baseHost: { default: "example.com" } },
      },
    ],
    parameters: [
      { $ref: "#/components/parameters/Id" },
      { name: "licenseId", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
      { $ref: "#/components/parameters/IfMatch" },
    ],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/LicensesUpdateDocument" } },
      },
    },
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/LicensesDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "428": { $ref: "#/components/responses/PreconditionRequired" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ operatorSession: [] }],
    "x-fundus-permission": "operator",
    "x-fundus-events": [
      "license.activated",
      "license.plan_changed",
      "license.cancelled",
      "license.reactivated",
      "license.expired",
      "license.suspended",
      "license.unsuspended",
      "license.updated",
    ],
  },
});

/** `PATCH /tenants/{id}/licenses/{licenseId}`: Change, suspend or lift the suspension of a license. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "updateTenantLicense",
      servers: ["baseHost"],
      security: [["operatorSession"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: licensesDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, updateTenantLicensePathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, updateTenantLicenseHeadersSchema);
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: licensesUpdateDocumentSchema,
    });
    return updateTenantLicenseHandler(readRequestContext(event), { path, headers, body });
  },
});

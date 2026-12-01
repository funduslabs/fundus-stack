import {
  jsonApiMediaType,
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  readValidatedRequestBody,
} from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import {
  updateLicenseHandler,
  updateLicenseHeadersSchema,
  updateLicensePathSchema,
} from "../../../../../../modules/registry/index.ts";
import { emptyQuerySchema } from "../../../../../../shared/schemas/emptyQuerySchema.ts";
import { licensesUpdateDocumentSchema } from "../../../../../../shared/schemas/licensesUpdateDocumentSchema.ts";
import { licensesDocumentSchema } from "../../../../../../shared/schemas/licensesDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "updateLicense",
    tags: ["products"],
    summary: "Change the plan, convert a trial, cancel or renew",
    description:
      "`plan`: change the plan. `status: active` converts a trial, withdraws a cancellation before `endsAt` (`reactivated`) or renews an expired license (`activated`). `status: cancelled` ends access at `endsAt` (the trial end for trials); without one the license expires at once. `trialEndsAt`, `endsAt` and `limits` are written by operators only, and only operators suspend (403). A `suspended` license cannot be changed by the organization (409 `license_suspended`); cancelling an expired license is 409 `conflict`; other statuses and unknown plans are 422. Needs `platform.manage_licenses` (404 otherwise). Grants and product data are kept when access ends.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IfMatch" }],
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
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "428": { $ref: "#/components/responses/PreconditionRequired" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-permission": "platform.manage_licenses",
    "x-fundus-events": [
      "license.plan_changed",
      "license.activated",
      "license.cancelled",
      "license.reactivated",
      "license.expired",
    ],
  },
});

/** `PATCH /organization/licenses/{id}`: Change the plan, convert a trial, cancel or renew. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "updateLicense",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: licensesDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, updateLicensePathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, updateLicenseHeadersSchema);
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: licensesUpdateDocumentSchema,
    });
    return updateLicenseHandler(readRequestContext(event), { path, headers, body });
  },
});

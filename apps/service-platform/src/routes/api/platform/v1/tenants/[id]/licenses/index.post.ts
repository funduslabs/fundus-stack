import {
  jsonApiMediaType,
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  readValidatedRequestBody,
} from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import {
  idempotency,
  operationMiddleware,
  operationResponses,
} from "../../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../../http/readRequestContext.ts";
import {
  createTenantLicenseHandler,
  createTenantLicenseHeadersSchema,
  createTenantLicensePathSchema,
} from "../../../../../../../modules/operator/index.ts";
import { emptyQuerySchema } from "../../../../../../../shared/schemas/emptyQuerySchema.ts";
import { licensesCreateDocumentSchema } from "../../../../../../../shared/schemas/licensesCreateDocumentSchema.ts";
import { licensesDocumentSchema } from "../../../../../../../shared/schemas/licensesDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createTenantLicense",
    tags: ["operator"],
    summary: "Give a tenant a license",
    description:
      "Creates a license with `source: operator` for the tenant in the path, for example free of charge or for a fixed term (`endsAt`): a `trial` until `trialEndsAt` when one is given, else `active`. `limits` overrides the plan's. An unknown product or plan, or a date that does not lie in the future, is 422; an unknown tenant 404. 409 `license_exists` if the tenant has one; change it with PATCH instead.",
    servers: [
      {
        url: "https://{baseHost}",
        description:
          "Base host (`platform.baseUrl` in `single` mode, `platform.baseDomain` in `multi`): no tenant; operators sign in and work here. In `single` mode it is also the tenant host.",
        variables: { baseHost: { default: "example.com" } },
      },
    ],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IdempotencyKey" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/LicensesCreateDocument" } },
      },
    },
    responses: {
      "201": {
        description: "Created",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/LicensesDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ operatorSession: [] }],
    "x-fundus-permission": "operator",
    "x-fundus-events": ["license.trial_started", "license.activated"],
  },
});

/** `POST /tenants/{id}/licenses`: Give a tenant a license. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "createTenantLicense",
      servers: ["baseHost"],
      security: [["operatorSession"]],
    }),
    idempotency(),
    operationResponses({
      "201": { contentType: jsonApiMediaType, schema: licensesDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, createTenantLicensePathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, createTenantLicenseHeadersSchema);
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: licensesCreateDocumentSchema,
    });
    return createTenantLicenseHandler(readRequestContext(event), { path, headers, body });
  },
});

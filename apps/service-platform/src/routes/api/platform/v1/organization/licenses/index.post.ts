import {
  jsonApiMediaType,
  readValidatedHeaders,
  readValidatedQuery,
  readValidatedRequestBody,
} from "@fundusstack/server";
import { defineHandler, defineRouteMeta } from "nitro";
import {
  idempotency,
  operationMiddleware,
  operationResponses,
} from "../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import {
  createLicenseHandler,
  createLicenseHeadersSchema,
} from "../../../../../../modules/registry/index.ts";
import { emptyQuerySchema } from "../../../../../../shared/schemas/emptyQuerySchema.ts";
import { licensesCreateDocumentSchema } from "../../../../../../shared/schemas/licensesCreateDocumentSchema.ts";
import { licensesDocumentSchema } from "../../../../../../shared/schemas/licensesDocumentSchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createLicense",
    tags: ["products"],
    summary: "Acquire a product",
    description:
      "Self-service: takes effect at once. Starts a `trial` if the plan has trial days and the organization never had a trial of the product, else `active`. One license per organization and product: if one exists, 409 `license_exists`; renew it with PATCH instead. Billing is out of scope; a later extension may answer with `pending`. Needs `platform.manage_licenses` (404 otherwise). An unknown product or plan, or `trialEndsAt`, `endsAt` or `limits` (written by operators only), is 422.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/IdempotencyKey" }],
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
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-permission": "platform.manage_licenses",
    "x-fundus-events": ["license.trial_started", "license.activated"],
  },
});

/** `POST /organization/licenses`: Acquire a product. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "createLicense",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    idempotency(),
    operationResponses({
      "201": { contentType: jsonApiMediaType, schema: licensesDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, createLicenseHeadersSchema);
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: licensesCreateDocumentSchema,
    });
    return createLicenseHandler(readRequestContext(event), { headers, body });
  },
});

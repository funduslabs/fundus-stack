import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { LOGO_LIMITS } from "../../../../../modules/tenancy/constants/LOGO_LIMITS.ts";
import { logosDocumentSchema } from "../../../../../modules/tenancy/schemas/logosDocumentSchema.ts";
import { logosUpdateDocumentSchema } from "../../../../../modules/tenancy/schemas/logosUpdateDocumentSchema.ts";
import { updateOrganizationLogoHeadersSchema } from "../../../../../modules/tenancy/schemas/updateOrganizationLogoHeadersSchema.ts";
import { updateOrganizationLogoHandler } from "../../../../../modules/tenancy/services/updateOrganizationLogoHandler.ts";
import { emptyQuerySchema } from "../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "updateOrganizationLogo",
    tags: ["organization"],
    summary: "Set, change or remove the logo of your organization",
    description:
      "Needs `platform.manage_organization` (403). `image` is a PNG, JPEG or WebP file of at most 1 MiB in base64 (413), or `null` to remove the logo. The platform keeps only a PNG of at most 512 × 128 pixels that it draws from the file. It goes by the content of the file and refuses with 422: another format, SVG among them (`image_format_unsupported`), more than 8,000,000 pixels (`image_dimensions_exceeded`), an image that shows nothing (`image_blank`) and a file it cannot read (`image_unreadable`). A tenant may have 10 files converted in 10 minutes (429). 503 `unavailable` while another file of the tenant, or those of several others, are being converted, or when the conversion takes too long.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/IfMatch" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/LogosUpdateDocument" } },
      },
    },
    responses: {
      "200": {
        description: "OK",
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/LogosDocument" } },
        },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "413": { $ref: "#/components/responses/RequestTooLarge" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "428": { $ref: "#/components/responses/PreconditionRequired" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
      "503": { $ref: "#/components/responses/Unavailable" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_organization",
    "x-fundus-events": ["platform.organization.updated"],
  },
});

/** `PATCH /organization/logo`: set, change or remove the logo of the organization. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "updateOrganizationLogo",
      security: [["productJwt"]],
      maxBodyBytes: LOGO_LIMITS.documentBytes,
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: logosDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, updateOrganizationLogoHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: logosUpdateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await updateOrganizationLogoHandler(context.value, {
      headers: headers.value,
      body: body.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../services/readRequestContext.ts";
import { organizationsDocumentSchema } from "../../../../modules/tenancy/schemas/organizationsDocumentSchema.ts";
import { organizationsUpdateDocumentSchema } from "../../../../modules/tenancy/schemas/organizationsUpdateDocumentSchema.ts";
import { updateOrganizationHandler } from "../../../../modules/tenancy/services/updateOrganizationHandler.ts";
import { updateOrganizationHeadersSchema } from "../../../../modules/tenancy/schemas/updateOrganizationHeadersSchema.ts";
import { emptyQuerySchema } from "../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "updateOrganization",
    tags: ["organization"],
    summary: "Update your organization's name, locale or settings",
    description:
      "Needs `platform.manage_organization` (403). `data.id` must be the organization's id (422 with `source.pointer` `/data/id`). Enforcing single sign-on (`settings.security.isSsoEnforced`) needs an active identity provider (409 `identity_provider_required`) and an active break-glass user (409 `break_glass_user_required`), so nobody is locked out.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/IfMatch" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/OrganizationsUpdateDocument" } },
      },
    },
    responses: {
      "200": {
        description: "OK",
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/OrganizationsDocument" } },
        },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "409": { $ref: "#/components/responses/Conflict" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "428": { $ref: "#/components/responses/PreconditionRequired" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.manage_organization",
    "x-fundus-events": ["platform.organization.updated"],
  },
});

/** `PATCH /organization`: Update your organization's name, locale or settings. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "updateOrganization",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: organizationsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, updateOrganizationHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: organizationsUpdateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await updateOrganizationHandler(context.value, {
      headers: headers.value,
      body: body.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

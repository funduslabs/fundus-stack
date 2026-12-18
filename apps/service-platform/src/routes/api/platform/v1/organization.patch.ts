import { jsonApiMediaType } from "@fundusstack/server";
import { readValidatedHeaders } from "../../../../services/readValidatedHeaders.ts";
import { readValidatedQuery } from "../../../../services/readValidatedQuery.ts";
import { readValidatedRequestBody } from "../../../../services/readValidatedRequestBody.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../services/readRequestContext.ts";
import { organizationsDocumentSchema } from "../../../../modules/tenancy/schemas/organizationsDocumentSchema.ts";
import { organizationsUpdateDocumentSchema } from "../../../../modules/tenancy/schemas/organizationsUpdateDocumentSchema.ts";
import { updateOrganizationHandler } from "../../../../modules/tenancy/services/updateOrganizationHandler.ts";
import { updateOrganizationHeadersSchema } from "../../../../modules/tenancy/schemas/updateOrganizationHeadersSchema.ts";
import { emptyQuerySchema } from "../../../../schemas/emptyQuerySchema.ts";
import { orThrowHttpError } from "../../../../services/orThrowHttpError.ts";

defineRouteMeta({
  openAPI: {
    operationId: "updateOrganization",
    tags: ["organization"],
    summary: "Update your organization's name, locale or settings",
    description:
      "Needs `platform.manage_organization` (403). `data.id` must be the organization's id (422 with `source.pointer` `/data/id`).",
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
      "200": { contentType: jsonApiMediaType, schema: organizationsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, updateOrganizationHeadersSchema);
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: organizationsUpdateDocumentSchema,
    });
    return updateOrganizationHandler(orThrowHttpError(readRequestContext(event)), { headers, body });
  },
});

import { jsonApiMediaType } from "@fundusstack/server";
import {
  readValidatedHeaders,
  readValidatedPath,
  readValidatedQuery,
  readValidatedRequestBody,
} from "../../../../../../http/serverReaders.ts";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../../../http/readRequestContext.ts";
import {
  applicationsDocumentSchema,
  applicationsUpdateDocumentSchema,
  updateApplicationHandler,
  updateApplicationHeadersSchema,
  updateApplicationPathSchema,
} from "../../../../../../modules/oauth/index.ts";
import { emptyQuerySchema } from "../../../../../../shared/schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "updateApplication",
    tags: ["applications"],
    summary: "Block or unblock an application",
    description:
      "Applications register themselves at `/auth/oauth/register` (RFC 7591) without approval (`platform.application.registered`). Blocking revokes every user's authorisation of the application and its tokens at once, and refuses new ones (`platform.application.blocked`); unblocking allows new authorisations but restores nothing (`platform.application.unblocked`). Without `platform.manage_applications` the answer is 404. `data.id` must be the path id (422 with `source.pointer` `/data/id`); `If-Match` is required.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/Id" }, { $ref: "#/components/parameters/IfMatch" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ApplicationsUpdateDocument" } },
      },
    },
    responses: {
      "200": {
        description: "OK",
        content: {
          "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ApplicationsDocument" } },
        },
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "412": { $ref: "#/components/responses/PreconditionFailed" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "428": { $ref: "#/components/responses/PreconditionRequired" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ sessionCookie: [] }, { bearerToken: [] }, { productJwt: [] }],
    "x-fundus-permission": "platform.manage_applications",
    "x-fundus-events": ["platform.application.blocked", "platform.application.unblocked"],
  },
});

/** `PATCH /organization/applications/{id}`: Block or unblock an application. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "updateApplication",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: applicationsDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, updateApplicationPathSchema);
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const headers = readValidatedHeaders(event, updateApplicationHeadersSchema);
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: applicationsUpdateDocumentSchema,
    });
    return updateApplicationHandler(readRequestContext(event), { path, headers, body });
  },
});

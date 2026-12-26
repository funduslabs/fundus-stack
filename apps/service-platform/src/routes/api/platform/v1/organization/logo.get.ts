import { JSON_API_MEDIA_TYPE, readValidatedQuery, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { getOrganizationLogoQuerySchema } from "../../../../../modules/tenancy/schemas/getOrganizationLogoQuerySchema.ts";
import { logosDocumentSchema } from "../../../../../modules/tenancy/schemas/logosDocumentSchema.ts";
import { getOrganizationLogoHandler } from "../../../../../modules/tenancy/services/getOrganizationLogoHandler.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getOrganizationLogo",
    tags: ["organization"],
    summary: "Get the logo of your organization",
    description:
      "The logo as a PNG in base64, at most 512 × 128 pixels, and the background it can be seen on. Without a logo `image` is `null` and `background` is absent.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ name: "fields[logos]", in: "query", schema: { type: "string" } }],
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
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "platform.view_directory",
  },
});

/** `GET /organization/logo`: the logo of the organization of the host, for its members. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getOrganizationLogo",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: logosDocumentSchema, headers: ["ETag"] },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: getOrganizationLogoQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await getOrganizationLogoHandler(context.value, { query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

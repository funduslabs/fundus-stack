import { JSON_API_MEDIA_TYPE, readValidatedQuery, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../services/readRequestContext.ts";
import { demoModesDocumentSchema } from "../../../../../modules/tenancy/schemas/demoModesDocumentSchema.ts";
import { getDemoModeHandler } from "../../../../../modules/tenancy/services/getDemoModeHandler.ts";
import { getDemoModeQuerySchema } from "../../../../../modules/tenancy/schemas/getDemoModeQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "getDemoMode",
    tags: ["organization"],
    summary: "Get the demo mode of your organization",
    description:
      "Whether features are switched off because the organization is a demo, which ones and where to ask about them, and, for a demo, when it was handed over and how many people have had an account in it. A service refuses these features itself and asks for the state on every use; the user interface shows something else in their place. Only the tenant of the credential decides: no parameter or header changes the answer.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ name: "fields[demo-modes]", in: "query", schema: { type: "string" } }],
    responses: {
      "200": {
        description: "OK",
        headers: { ETag: { $ref: "#/components/headers/ETag" } },
        content: {
          "application/vnd.api+json": {
            schema: { $ref: "#/components/schemas/DemoModesDocument" },
          },
        },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "404": { $ref: "#/components/responses/NotFound" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "self",
  },
});

/** `GET /organization/demo-mode`: whether the features that are off in demos are off for the organization. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "getDemoMode",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": {
        contentType: JSON_API_MEDIA_TYPE,
        schema: demoModesDocumentSchema,
        headers: ["ETag"],
      },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: getDemoModeQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = getDemoModeHandler(context.value, { query: query.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

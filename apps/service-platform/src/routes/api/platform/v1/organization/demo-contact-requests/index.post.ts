import {
  JSON_API_MEDIA_TYPE,
  readValidatedHeaders,
  readValidatedQuery,
  readValidatedRequestBody,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { idempotency } from "../../../../../../services/idempotency.ts";
import { operationMiddleware } from "../../../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../../../services/readRequestContext.ts";
import { createDemoContactRequestHandler } from "../../../../../../modules/tenancy/services/createDemoContactRequestHandler.ts";
import { createDemoContactRequestHeadersSchema } from "../../../../../../modules/tenancy/schemas/createDemoContactRequestHeadersSchema.ts";
import { demoContactRequestsCreateDocumentSchema } from "../../../../../../modules/tenancy/schemas/demoContactRequestsCreateDocumentSchema.ts";
import { demoContactRequestsDocumentSchema } from "../../../../../../modules/tenancy/schemas/demoContactRequestsDocumentSchema.ts";
import { emptyQuerySchema } from "../../../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createDemoContactRequest",
    tags: ["organization"],
    summary: 'Report a click on "Talk to us" in a demo',
    description:
      "The user interface sends it when a person opens the contact link in place of a feature that is off (`contactUrl` of `getDemoMode`). `feature` is one of the `offFeatures` (422). Only people can report (403), and only while the demo mode is active and the installation wants to know (`isContactReported` of `getDemoMode`, 409). An organization reports at most 10 an hour (429). It becomes the event `platform.demo.contact_requested` with the feature and nothing about the user; nothing else is stored, so there is nothing to read.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [{ $ref: "#/components/parameters/IdempotencyKey" }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": {
          schema: { $ref: "#/components/schemas/DemoContactRequestsCreateDocument" },
        },
      },
    },
    responses: {
      "201": {
        description: "Created",
        content: {
          "application/vnd.api+json": {
            schema: { $ref: "#/components/schemas/DemoContactRequestsDocument" },
          },
        },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": { $ref: "#/components/responses/Forbidden" },
      "404": { $ref: "#/components/responses/NotFound" },
      "409": { $ref: "#/components/responses/Conflict" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "self",
    "x-fundus-events": ["platform.demo.contact_requested"],
  },
});

/** `POST /organization/demo-contact-requests`: report a click on "Talk to us" in a demo. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "createDemoContactRequest",
      security: [["productJwt"]],
    }),
    idempotency(),
    operationResponses({
      "201": { contentType: JSON_API_MEDIA_TYPE, schema: demoContactRequestsDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, createDemoContactRequestHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: demoContactRequestsCreateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await createDemoContactRequestHandler(context.value, {
      headers: headers.value,
      body: body.value,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

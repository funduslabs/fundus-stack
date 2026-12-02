import { jsonApiMediaType, readValidatedQuery, readValidatedRequestBody } from "@funduslabs/server";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware, operationResponses } from "../../../../http/middlewares/index.ts";
import { readRequestContext } from "../../../../http/readRequestContext.ts";
import {
  eventsCreateDocumentSchema,
  eventsDocumentSchema,
  publishEventHandler,
} from "../../../../modules/events/index.ts";
import { emptyQuerySchema } from "../../../../shared/schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "publishEvent",
    tags: ["events"],
    summary: "Deliver an event of the calling product",
    description:
      "How products hand their events to the platform, from their outbox. Called with the product credential of the event's tenant (client credentials grant, `aud: platform`, `sub: product:<slug>`). The tenant and the source come from that token, never from the body: the event gets `tenantId` from the token and `source: fundus-<slug>`. `type` must be one of the event types of the product's accepted manifest, which all start with its `eventPrefix` (ADR G-0014; it may differ from the namespace). `data.id` is the event id from the outbox, the one exception to server-generated ids, so a retried delivery is recognised: the same id with the same content returns 200 and is not processed again; with other content it is a 409. Once accepted, the platform forwards the event to tenant webhooks, realtime sessions and notifications.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/EventsCreateDocument" } },
      },
    },
    responses: {
      "200": {
        description: "Already accepted earlier (same id and content); not processed again.",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/EventsDocument" } } },
      },
      "201": {
        description: "Accepted for the first time.",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/EventsDocument" } } },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": {
        description: "Not a product credential (`code`: `forbidden`).",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ErrorDocument" } } },
      },
      "409": { $ref: "#/components/responses/Conflict" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-events": [],
    "x-fundus-permission": "product principal; own event types, tenant of the token",
  },
});

/** `POST /events`: Deliver an event of the calling product. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "publishEvent",
      servers: ["tenantHost"],
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: jsonApiMediaType, schema: eventsDocumentSchema },
      "201": { contentType: jsonApiMediaType, schema: eventsDocumentSchema },
    }),
  ],
  handler: async (event) => {
    await readValidatedQuery(event, { schema: emptyQuerySchema });
    const body = await readValidatedRequestBody(event, {
      contentType: jsonApiMediaType,
      schema: eventsCreateDocumentSchema,
    });
    return publishEventHandler(readRequestContext(event), { body });
  },
});

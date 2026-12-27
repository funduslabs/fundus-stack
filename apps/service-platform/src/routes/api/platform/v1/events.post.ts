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
import { eventsCreateDocumentSchema } from "../../../../modules/events/schemas/eventsCreateDocumentSchema.ts";
import { eventsDocumentSchema } from "../../../../modules/events/schemas/eventsDocumentSchema.ts";
import { createEventHandler } from "../../../../modules/events/services/createEventHandler.ts";
import { createEventHeadersSchema } from "../../../../modules/events/schemas/createEventHeadersSchema.ts";
import { emptyQuerySchema } from "../../../../schemas/emptyQuerySchema.ts";

defineRouteMeta({
  openAPI: {
    operationId: "createEvent",
    tags: ["events"],
    summary: "Deliver an event of the calling service",
    description:
      "How services hand their events to the platform, from their outbox: a service of the installation with the JWT of its service account for the event's tenant (client credentials grant, `aud: platform`), a customer service with the access token of its service account (the one its registration names). The tenant and the producing service come from that token, never from the body. `type` is `<slug>.<resource>.<event>` and must start with the slug of the producing service (422); the body holds no other member than the ones of the envelope, and no `id`: the platform assigns it. The `Idempotency-Key` is the id of the service's outbox entry, per tenant and producing service, and is kept until the tenant is deleted: the same key with the same content returns 200 and is not processed again; with other content it is a 409 `conflict`. Once accepted, the platform forwards the event to tenant webhooks, realtime sessions and notifications.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      {
        name: "Idempotency-Key",
        in: "header",
        required: true,
        description: "The id of the service's outbox entry; its retries send the same.",
        schema: { type: "string", minLength: 1, maxLength: 255 },
      },
    ],
    requestBody: {
      required: true,
      content: {
        "application/vnd.api+json": { schema: { $ref: "#/components/schemas/EventsCreateDocument" } },
      },
    },
    responses: {
      "200": {
        description: "Already accepted earlier (same key and content); not processed again.",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/EventsDocument" } } },
      },
      "201": {
        description: "Accepted for the first time.",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/EventsDocument" } } },
      },
      "400": { $ref: "#/components/responses/BadRequest" },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "403": {
        description:
          "The caller may not deliver events in this organization (`code`: `permission_missing`), or a request with a session cookie names another `Origin` (`forbidden`).",
        content: { "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ErrorDocument" } } },
      },
      "409": { $ref: "#/components/responses/Conflict" },
      "422": { $ref: "#/components/responses/Unprocessable" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-events": [],
    "x-fundus-permission": "platform.publish_events",
  },
});

/** `POST /events`: Deliver an event of the calling service. */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "createEvent",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": { contentType: JSON_API_MEDIA_TYPE, schema: eventsDocumentSchema },
      "201": { contentType: JSON_API_MEDIA_TYPE, schema: eventsDocumentSchema },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: emptyQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const headers = readValidatedHeaders(event, createEventHeadersSchema);
    if (!headers.isOk) throw toHttpError(headers.error);
    const body = await readValidatedRequestBody(event, {
      contentType: JSON_API_MEDIA_TYPE,
      schema: eventsCreateDocumentSchema,
    });
    if (!body.isOk) throw toHttpError(body.error);
    const result = await createEventHandler(context.value, { headers: headers.value, body: body.value });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

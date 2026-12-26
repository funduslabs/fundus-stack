import { readValidatedQuery, toHttpError } from "@fundusstack/server-sdk/http";
import { defineHandler, defineRouteMeta } from "nitro";
import { operationMiddleware } from "../../../../services/operationMiddleware.ts";
import { operationResponses } from "../../../../services/operationResponses.ts";
import { readRequestContext } from "../../../../services/readRequestContext.ts";
import { eventEnvelopeSchema } from "../../../../modules/events/schemas/eventEnvelopeSchema.ts";
import { streamEventsHandler } from "../../../../modules/events/services/streamEventsHandler.ts";
import { streamEventsQuerySchema } from "../../../../modules/events/schemas/streamEventsQuerySchema.ts";
import { streamEventsResponse200Schema } from "../../../../modules/events/schemas/streamEventsResponse200Schema.ts";
import { isStreamCredentialOpen } from "../../../../modules/identity/services/isStreamCredentialOpen.ts";

defineRouteMeta({
  openAPI: {
    operationId: "streamEvents",
    tags: ["events"],
    summary: "Stream realtime events (server-sent events)",
    description:
      "Delivers events whose audience matches the session. Platform events (`platform.*`) are for whoever holds the permission that manages what they are about (e.g. `platform.manage_teams` for `platform.team.*`) and for the users, service accounts and teams they are about; products set the audience of theirs. May lose events; refetch details through the API. With every heartbeat comment the stream checks its session or token again and ends once it was signed out, revoked or expired. Through `service-gateway` it is opened with the gateway's JWT, and the gateway closes it once the session or token behind that JWT is revoked.",
    servers: [{ url: "https://{tenantHost}", variables: { tenantHost: { default: "acme.example.com" } } }],
    parameters: [
      {
        name: "types",
        in: "query",
        schema: { type: "string" },
        description: "Comma-separated event types, wildcards allowed (`mcp-gateway.*`).",
      },
    ],
    responses: {
      "200": {
        description: "Event stream; each `data:` line is one EventEnvelope.",
        content: {
          "text/event-stream": {
            schema: { type: "string" },
            "x-event-schema": { $ref: "#/components/schemas/EventEnvelope" },
          },
        },
      },
      "401": { $ref: "#/components/responses/Unauthorized" },
      "429": { $ref: "#/components/responses/TooManyRequests" },
    },
    security: [{ productJwt: [] }],
    "x-fundus-permission": "self",
    "x-fundus-protocol": "https://html.spec.whatwg.org/multipage/server-sent-events.html",
  },
});

/** `GET /events`: Stream realtime events (server-sent events). */
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "streamEvents",
      security: [["productJwt"]],
    }),
    operationResponses({
      "200": {
        contentType: "text/event-stream",
        schema: streamEventsResponse200Schema,
        eventSchema: eventEnvelopeSchema,
      },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event);
    if (!context.isOk) throw toHttpError(context.error);
    const query = await readValidatedQuery(event, { schema: streamEventsQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const result = await streamEventsHandler(context.value, {
      query: query.value,
      isCredentialOpen: isStreamCredentialOpen,
    });
    if (!result.isOk) throw toHttpError(result.error);
    return result.value;
  },
});

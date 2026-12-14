import { defineHandler, defineRouteMeta } from "nitro";
import { answerNotFound } from "../../http/answerNotFound.ts";

// The OpenAPI components only the operations of the module `events` use
// (see `components.get.ts`); zod twins in `src/modules/events/schemas/`.
defineRouteMeta({
  openAPI: {
    tags: ["internal"],
    summary: "Carrier of the OpenAPI components of the module events; always 404",
    $global: {
      components: {
        schemas: {
          Audience: {
            oneOf: [
              {
                type: "object",
                required: ["kind", "id"],
                properties: { kind: { const: "user" }, id: { $ref: "#/components/schemas/Id" } },
              },
              {
                type: "object",
                required: ["kind", "id"],
                properties: { kind: { const: "team" }, id: { $ref: "#/components/schemas/Id" } },
              },
              { type: "object", required: ["kind"], properties: { kind: { const: "tenant" } } },
              {
                type: "object",
                required: ["kind", "resource", "permission"],
                properties: {
                  kind: { const: "permission" },
                  resource: { $ref: "#/components/schemas/ObjectRef" },
                  permission: { type: "string" },
                },
              },
            ],
          },
          EventEnvelope: {
            type: "object",
            required: ["id", "type", "tenantId", "actor", "occurredAt", "data"],
            properties: {
              id: { $ref: "#/components/schemas/Id" },
              type: { type: "string", examples: ["platform.user.deactivated"] },
              tenantId: { $ref: "#/components/schemas/Id" },
              actor: {
                // A pseudonym (`psn_…`) is the id of a `user` only, without `act` (ADR 0015).
                anyOf: [
                  {
                    type: "object",
                    additionalProperties: false,
                    required: ["type", "id"],
                    properties: {
                      type: { type: "string", enum: ["user", "service_account", "operator"] },
                      id: { type: "string" },
                      act: {
                        type: "object",
                        additionalProperties: false,
                        required: ["sub"],
                        properties: { sub: { type: "string" } },
                      },
                    },
                  },
                  {
                    type: "object",
                    additionalProperties: false,
                    required: ["type"],
                    properties: {
                      type: { const: "system" },
                      act: {
                        type: "object",
                        additionalProperties: false,
                        required: ["sub"],
                        properties: { sub: { type: "string" } },
                      },
                    },
                  },
                ],
              },
              occurredAt: { $ref: "#/components/schemas/Timestamp" },
              data: { type: "object", description: "Ids and a short summary; no email addresses or names." },
              audience: { type: "array", items: { $ref: "#/components/schemas/Audience" } },
            },
          },
          EventsAttributes: {
            type: "object",
            properties: {
              type: { type: "string", examples: ["mcp-gateway.virtual_server.created"] },
              tenantId: { $ref: "#/components/schemas/Id", description: "From the token.", readOnly: true },
              actor: { $ref: "#/components/schemas/EventEnvelope/properties/actor" },
              occurredAt: { $ref: "#/components/schemas/Timestamp" },
              data: { type: "object", description: "Ids and a short summary; no email addresses or names." },
              audience: { type: "array", items: { $ref: "#/components/schemas/Audience" } },
              receivedAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
            },
          },
          Events: {
            type: "object",
            required: ["type", "id", "attributes"],
            properties: {
              type: { const: "events" },
              id: { $ref: "#/components/schemas/Id", description: "The event id from the product's outbox." },
              attributes: { $ref: "#/components/schemas/EventsAttributes" },
            },
          },
          EventsDocument: {
            type: "object",
            required: ["data"],
            properties: { data: { $ref: "#/components/schemas/Events" } },
          },
          EventsCreateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "id", "attributes"],
                properties: {
                  type: { const: "events" },
                  id: {
                    $ref: "#/components/schemas/Id",
                    description: "The event id from the product's outbox; retries send the same id.",
                  },
                  attributes: {
                    type: "object",
                    additionalProperties: false,
                    required: ["type", "actor", "occurredAt", "data"],
                    properties: {
                      type: {
                        type: "string",
                        pattern: "^[a-z][a-z0-9-]*\\.[a-z][a-z0-9_]*\\.[a-z][a-z0-9_]*$",
                        examples: ["mcp-gateway.virtual_server.created"],
                      },
                      actor: { $ref: "#/components/schemas/EventEnvelope/properties/actor" },
                      occurredAt: { $ref: "#/components/schemas/Timestamp" },
                      data: { type: "object" },
                      audience: { type: "array", items: { $ref: "#/components/schemas/Audience" } },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
});

/** Answers like an unknown path: this route only carries the components above. */
export default defineHandler(answerNotFound);

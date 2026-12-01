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
          FundusEvent: {
            type: "object",
            required: ["id", "type", "source", "tenantId", "actor", "occurredAt", "data"],
            properties: {
              id: { $ref: "#/components/schemas/Id" },
              type: { type: "string", examples: ["user.deactivated"] },
              source: { type: "string", examples: ["fundus-platform"] },
              tenantId: { $ref: "#/components/schemas/Id" },
              actor: {
                // Unmarked, or marked `pseudonymous`: then a user with a pseudonym as id and no `act` (ADR 0015).
                anyOf: [
                  {
                    type: "object",
                    properties: {
                      type: {
                        type: "string",
                        enum: ["user", "service_account", "product", "operator", "system"],
                      },
                      id: { type: "string" },
                      act: { type: "string" },
                      pseudonymous: { const: false },
                    },
                  },
                  {
                    type: "object",
                    additionalProperties: false,
                    required: ["type", "id", "pseudonymous"],
                    properties: {
                      type: { const: "user" },
                      id: { type: "string", pattern: "^psn_[0-9a-hjkmnp-tv-z]{26}$" },
                      pseudonymous: {
                        const: true,
                        description: "`true`: `id` is a pseudonym (`psn_…`), not a user id (ADR 0015).",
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
              type: { type: "string", examples: ["mcp_gateway.virtual_server.created"] },
              source: {
                type: "string",
                description: "`fundus-<slug>` of the calling product, from the token.",
                readOnly: true,
                examples: ["fundus-mcp-gateway"],
              },
              tenantId: { $ref: "#/components/schemas/Id", description: "From the token.", readOnly: true },
              actor: { $ref: "#/components/schemas/FundusEvent/properties/actor" },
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
                        pattern: "^[a-z][a-z0-9_]*\\.[a-z0-9_.]+$",
                        examples: ["mcp_gateway.virtual_server.created"],
                      },
                      actor: { $ref: "#/components/schemas/FundusEvent/properties/actor" },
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

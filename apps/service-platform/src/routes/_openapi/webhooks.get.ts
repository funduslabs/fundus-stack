import { defineHandler, defineRouteMeta } from "nitro";
import { answerNotFound } from "../../services/answerNotFound.ts";

// The OpenAPI components only the operations of the module `webhooks` use
// (see `components.get.ts`); zod twins in `src/modules/webhooks/schemas/`.
defineRouteMeta({
  openAPI: {
    tags: ["internal"],
    summary: "Carrier of the OpenAPI components of the module webhooks; always 404",
    $global: {
      components: {
        schemas: {
          WebhookSubscriptionsAttributes: {
            type: "object",
            properties: {
              url: { type: "string", format: "uri" },
              description: { type: "string", maxLength: 500 },
              eventTypes: {
                type: "array",
                minItems: 1,
                items: { type: "string", examples: ["mcp_gateway.*", "platform.user.deactivated"] },
              },
              status: { type: "string", enum: ["active", "disabled"] },
              disabledReason: {
                type: ["string", "null"],
                enum: ["manual", "consecutive_failures", null],
                readOnly: true,
              },
              createdAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
              updatedAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
            },
          },
          WebhookSubscriptions: {
            type: "object",
            required: ["type", "id", "attributes"],
            properties: {
              type: { const: "webhook-subscriptions" },
              id: { $ref: "#/components/schemas/Id" },
              attributes: { $ref: "#/components/schemas/WebhookSubscriptionsAttributes" },
              links: { type: "object", properties: { self: { type: "string" } } },
            },
          },
          WebhookSubscriptionsDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { $ref: "#/components/schemas/WebhookSubscriptions" },
              included: { type: "array", items: { type: "object" } },
            },
          },
          WebhookSubscriptionsListDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { type: "array", items: { $ref: "#/components/schemas/WebhookSubscriptions" } },
              included: { type: "array", items: { type: "object" } },
              links: { $ref: "#/components/schemas/ListLinks" },
              meta: { $ref: "#/components/schemas/ListMeta" },
            },
          },
          WebhookSubscriptionsCreateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "attributes"],
                properties: {
                  type: { const: "webhook-subscriptions" },
                  attributes: {
                    type: "object",
                    properties: {
                      url: { type: "string", format: "uri" },
                      description: { type: "string", maxLength: 500 },
                      eventTypes: {
                        type: "array",
                        minItems: 1,
                        items: { type: "string", examples: ["mcp_gateway.*", "platform.user.deactivated"] },
                      },
                      status: { type: "string", enum: ["active", "disabled"] },
                    },
                    required: ["url", "eventTypes"],
                  },
                },
              },
            },
          },
          WebhookSubscriptionsUpdateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "id", "attributes"],
                properties: {
                  type: { const: "webhook-subscriptions" },
                  id: { $ref: "#/components/schemas/Id" },
                  attributes: {
                    type: "object",
                    properties: {
                      url: { type: "string", format: "uri" },
                      description: { type: "string", maxLength: 500 },
                      eventTypes: {
                        type: "array",
                        minItems: 1,
                        items: { type: "string", examples: ["mcp_gateway.*", "platform.user.deactivated"] },
                      },
                      status: { type: "string", enum: ["active", "disabled"] },
                    },
                  },
                },
              },
            },
          },
          WebhookDeliveriesAttributes: {
            type: "object",
            properties: {
              eventId: { type: "string", format: "uuid", readOnly: true },
              eventType: { type: "string", readOnly: true },
              status: {
                type: "string",
                enum: ["pending", "succeeded", "failed", "dead"],
                description:
                  "`pending` until the first attempt, `succeeded` after a `2xx`, `failed` while a retry is due at `nextAttemptAt`, `dead` when no attempt follows (attempts used up, or the subscription was disabled).",
                readOnly: true,
              },
              attempts: { type: "integer", minimum: 0, readOnly: true },
              responseStatus: { type: ["integer", "null"], readOnly: true },
              lastAttemptAt: {
                oneOf: [{ $ref: "#/components/schemas/Timestamp" }, { type: "null" }],
                readOnly: true,
              },
              nextAttemptAt: {
                oneOf: [{ $ref: "#/components/schemas/Timestamp" }, { type: "null" }],
                readOnly: true,
              },
              createdAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
            },
          },
          WebhookDeliveries: {
            type: "object",
            required: ["type", "id", "attributes"],
            properties: {
              type: { const: "webhook-deliveries" },
              id: { $ref: "#/components/schemas/Id" },
              attributes: { $ref: "#/components/schemas/WebhookDeliveriesAttributes" },
              links: { type: "object", properties: { self: { type: "string" } } },
              relationships: {
                type: "object",
                properties: {
                  subscription: {
                    $ref: "#/components/schemas/ToOne",
                    description: "Links to `webhook-subscriptions`.",
                  },
                  redeliveryOf: {
                    $ref: "#/components/schemas/ToOne",
                    description: "Links to `webhook-deliveries`.",
                  },
                },
              },
            },
          },
          WebhookDeliveriesDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { $ref: "#/components/schemas/WebhookDeliveries" },
              included: { type: "array", items: { type: "object" } },
            },
          },
          WebhookDeliveriesListDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { type: "array", items: { $ref: "#/components/schemas/WebhookDeliveries" } },
              included: { type: "array", items: { type: "object" } },
              links: { $ref: "#/components/schemas/ListLinks" },
              meta: { $ref: "#/components/schemas/ListMeta" },
            },
          },
        },
      },
    },
  },
});

/** Answers like an unknown path: this route only carries the components above. */
export default defineHandler(answerNotFound);

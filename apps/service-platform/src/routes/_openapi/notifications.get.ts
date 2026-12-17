import { defineHandler, defineRouteMeta } from "nitro";
import { answerNotFound } from "../../services/answerNotFound.ts";

// The OpenAPI components only the operations of the module `notifications` use
// (see `components.get.ts`); zod twins in `src/modules/notifications/schemas/`.
defineRouteMeta({
  openAPI: {
    tags: ["internal"],
    summary: "Carrier of the OpenAPI components of the module notifications; always 404",
    $global: {
      components: {
        schemas: {
          NotificationsAttributes: {
            type: "object",
            properties: {
              eventType: {
                type: "string",
                description: "The type of the event the notification was created from.",
                readOnly: true,
              },
              title: { type: "string", description: "In the language of the reader.", readOnly: true },
              body: { type: "string", description: "In the language of the reader.", readOnly: true },
              link: {
                type: "string",
                description:
                  "The path in the console of the page the notification is about, `/<slug>/…`; absent when the product names none.",
                readOnly: true,
              },
              read: { type: "boolean", description: "Whether the receiver marked it as read." },
              createdAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
            },
          },
          Notifications: {
            type: "object",
            required: ["type", "id", "attributes"],
            properties: {
              type: { const: "notifications" },
              id: { $ref: "#/components/schemas/Id" },
              attributes: { $ref: "#/components/schemas/NotificationsAttributes" },
              links: { type: "object", properties: { self: { type: "string" } } },
            },
          },
          NotificationsDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { $ref: "#/components/schemas/Notifications" },
              included: { type: "array", items: { type: "object" } },
            },
          },
          NotificationsListDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { type: "array", items: { $ref: "#/components/schemas/Notifications" } },
              included: { type: "array", items: { type: "object" } },
              links: { $ref: "#/components/schemas/ListLinks" },
              meta: { $ref: "#/components/schemas/ListMeta" },
            },
          },
          NotificationsUpdateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "id", "attributes"],
                properties: {
                  type: { const: "notifications" },
                  id: { $ref: "#/components/schemas/Id" },
                  attributes: { type: "object", properties: { read: { type: "boolean" } } },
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

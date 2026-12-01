import { defineHandler, defineRouteMeta } from "nitro";
import { answerNotFound } from "../../http/answerNotFound.ts";

// The OpenAPI components only the operations of the module `registry` use
// (see `components.get.ts`); zod twins in `src/modules/registry/schemas/`.
defineRouteMeta({
  openAPI: {
    tags: ["internal"],
    summary: "Carrier of the OpenAPI components of the module registry; always 404",
    $global: {
      components: {
        schemas: {
          ProductsAttributes: {
            type: "object",
            properties: {
              name: { type: "string", readOnly: true },
              description: { type: "string", readOnly: true },
              version: { type: "string", readOnly: true },
              manifestUrl: { type: "string", format: "uri", readOnly: true },
              status: { type: "string", enum: ["available", "incompatible", "unreachable"], readOnly: true },
              oauthResource: {
                type: "boolean",
                description: "Declares OAuth protected resource paths in its manifest.",
                readOnly: true,
              },
              plans: { type: "array", items: { $ref: "#/components/schemas/ProductPlan" }, readOnly: true },
              defaultPlan: {
                type: "string",
                description: "Plan id used when an acquisition names none.",
                readOnly: true,
              },
            },
          },
          Products: {
            type: "object",
            required: ["type", "id", "attributes"],
            properties: {
              type: { const: "products" },
              id: { type: "string", description: "The product slug." },
              attributes: { $ref: "#/components/schemas/ProductsAttributes" },
              links: { type: "object", properties: { self: { type: "string" } } },
              relationships: {
                type: "object",
                properties: {
                  license: { $ref: "#/components/schemas/ToOne", description: "Links to `licenses`." },
                },
              },
            },
          },
          ProductsDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { $ref: "#/components/schemas/Products" },
              included: { type: "array", items: { type: "object" } },
            },
          },
          ProductsListDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { type: "array", items: { $ref: "#/components/schemas/Products" } },
              included: { type: "array", items: { type: "object" } },
              links: { $ref: "#/components/schemas/ListLinks" },
              meta: { $ref: "#/components/schemas/ListMeta" },
            },
          },
          ProductPlan: {
            type: "object",
            required: ["id", "name"],
            description: "A plan from fundus.config.yaml. Configuration data only: no prices.",
            properties: {
              id: { type: "string", examples: ["team"] },
              name: { type: "string" },
              trialDays: {
                type: ["integer", "null"],
                minimum: 1,
                description: "Days of the first trial; null: no trial.",
              },
              limits: {
                type: "object",
                description:
                  "Plan limits, reported and not enforced by the platform. `seats` counts distinct users who hold the product's `<namespace>.use`; other keys are product-specific.",
                properties: {
                  seats: { type: ["integer", "null"], minimum: 0, description: "Null: no seat limit." },
                },
                additionalProperties: { type: ["integer", "string", "boolean", "null"] },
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

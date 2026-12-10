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
              localizedName: {
                $ref: "#/components/schemas/LocalizedText",
                description: "The name in every language of the manifest; absent until a manifest was read.",
                readOnly: true,
              },
              module: {
                description:
                  "What the host loads (ADR G-0016 §6.3.5): the remote's name and its entry on this origin. Only for an `available` product whose license gives access and whose `<namespace>.use` the caller holds; `null` otherwise and in products included with licenses.",
                oneOf: [{ $ref: "#/components/schemas/ProductModule" }, { type: "null" }],
                readOnly: true,
              },
              navigation: {
                type: "array",
                description:
                  "The manifest's navigation entries the caller may see, with paths below `/<slug>`; empty when `module` is `null`.",
                items: { $ref: "#/components/schemas/ProductNavigationEntry" },
                readOnly: true,
              },
              commands: {
                type: "array",
                description:
                  "The manifest's commands of the host's command menu the caller may see, with paths below `/<slug>`; empty when `module` is `null`.",
                items: { $ref: "#/components/schemas/ProductCommand" },
                readOnly: true,
              },
              slotFills: {
                type: "array",
                description:
                  "The product's slot fills the caller may see (ADR G-0016 §7.3): the slot is offered by an `available` product (or the platform) whose version satisfies `targetVersion`, and the caller holds the fill's permission; empty when `module` is `null`.",
                items: { $ref: "#/components/schemas/ProductSlotFill" },
                readOnly: true,
              },
            },
          },
          LocalizedText: {
            type: "object",
            required: ["en", "de"],
            properties: { en: { type: "string" }, de: { type: "string" } },
            additionalProperties: { type: "string" },
          },
          ProductModule: {
            type: "object",
            required: ["remoteName", "entry"],
            properties: {
              remoteName: {
                type: "string",
                description: "Module Federation name, `fundus_<namespace>`.",
                examples: ["fundus_mcp_gateway"],
              },
              entry: {
                type: "string",
                description: "Path of the remote's `mf-manifest.json` below `/_modules/<slug>/<version>/`.",
                examples: ["/_modules/mcp-gateway/1.4.0/mf-manifest.json"],
              },
            },
          },
          ProductNavigationEntry: {
            type: "object",
            required: ["id", "label", "path", "icon", "children"],
            properties: {
              id: { type: "string" },
              label: { $ref: "#/components/schemas/LocalizedText" },
              path: {
                type: "string",
                description: "Absolute, below `/<slug>`.",
                examples: ["/notes/notebooks"],
              },
              icon: { type: "string", description: "A name of the `@funduslabs/ui` icon set." },
              children: { type: "array", items: { $ref: "#/components/schemas/ProductNavigationEntry" } },
            },
          },
          ProductCommand: {
            type: "object",
            required: ["id", "label", "path", "icon"],
            properties: {
              id: { type: "string" },
              label: { $ref: "#/components/schemas/LocalizedText" },
              path: {
                type: "string",
                description: "Absolute, below `/<slug>`.",
                examples: ["/notes/notebooks"],
              },
              action: {
                type: "string",
                description: "The host opens `path` with `?action=<action>`.",
                examples: ["create"],
              },
              icon: { type: "string", description: "A name of the `@funduslabs/ui` icon set." },
              keywords: {
                $ref: "#/components/schemas/LocalizedText",
                description: "Further words the search matches.",
              },
            },
          },
          ProductSlotFill: {
            type: "object",
            required: ["slot", "expose", "order"],
            properties: {
              slot: { type: "string", description: "`<slug>.<view>.<place>`." },
              expose: {
                type: "string",
                description: "The remote's exposed module.",
                examples: ["./ServerTab"],
              },
              label: { $ref: "#/components/schemas/LocalizedText" },
              order: { type: "integer" },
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
              meta: {
                allOf: [
                  { $ref: "#/components/schemas/ListMeta" },
                  {
                    type: "object",
                    properties: {
                      salesEmail: {
                        type: "string",
                        format: "email",
                        description:
                          "Where organizations ask for a license or a change of one (`licensing.salesEmail` of fundus.config.yaml); absent when not configured.",
                        examples: ["sales@example.com"],
                      },
                    },
                  },
                ],
              },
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

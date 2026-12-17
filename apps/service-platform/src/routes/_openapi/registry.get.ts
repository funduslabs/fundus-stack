import { defineHandler, defineRouteMeta } from "nitro";
import { answerNotFound } from "../../services/answerNotFound.ts";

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
              status: { type: "string", enum: ["available", "incompatible", "unreachable"], readOnly: true },
              statusReason: {
                type: "string",
                description:
                  "Why the product is off, or why its last valid manifest is in use; only for the owner and the admins, absent when all is well.",
                readOnly: true,
              },
              oauthResource: {
                type: "boolean",
                description: "Declares OAuth protected resource paths in its manifest.",
                readOnly: true,
              },
              enabled: {
                type: "boolean",
                description:
                  "Whether the product is enabled for the organization. A product that is not enabled answers `404` and none of its permissions is granted; the owner and the admins see it marked as not enabled, everybody else does not see it.",
                readOnly: true,
              },
              localizedName: {
                $ref: "#/components/schemas/LocalizedText",
                description: "The name in every language of the manifest; absent until a manifest was read.",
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
          Products: {
            type: "object",
            required: ["type", "id", "attributes"],
            properties: {
              type: { const: "products" },
              id: { type: "string", description: "The product slug." },
              attributes: { $ref: "#/components/schemas/ProductsAttributes" },
              links: { type: "object", properties: { self: { type: "string" } } },
            },
          },
          ProductsDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { $ref: "#/components/schemas/Products" },
            },
          },
          TenantProductsAttributes: {
            type: "object",
            description: "A product or enterprise extension as an operator sees it for one tenant.",
            properties: {
              name: { type: "string", readOnly: true },
              description: { type: "string", readOnly: true },
              status: {
                type: "string",
                enum: ["available", "incompatible", "unreachable"],
                description: "Whether the installation can serve the product now.",
                readOnly: true,
              },
              enabled: {
                type: "boolean",
                description: "Whether the product is enabled for the tenant. Changed by `PATCH`.",
              },
              enabledAt: {
                oneOf: [{ $ref: "#/components/schemas/Timestamp" }, { type: "null" }],
                description: "When the product was enabled for the tenant; `null` while it is not enabled.",
                readOnly: true,
              },
              activeUsers: {
                oneOf: [{ type: "integer", minimum: 0 }, { type: "null" }],
                description:
                  "How many active users of the tenant hold the permission `<slug>.use`, as a number and never with names; `null` while the product is not enabled. It counts who may use the product, not who did.",
                readOnly: true,
              },
              dataStatus: {
                type: "string",
                enum: ["kept", "being_deleted"],
                description:
                  "The data of a disabled product: `kept`, or `being_deleted` once an operator started the final deletion (`PATCH`, 30 days after it was disabled, cannot be undone). Absent while the product is enabled and when nothing of it waits to be deleted.",
              },
              disabledAt: {
                $ref: "#/components/schemas/Timestamp",
                description: "When the product was disabled; absent like `dataStatus`.",
                readOnly: true,
              },
              finalDeletionAllowedAt: {
                $ref: "#/components/schemas/Timestamp",
                description:
                  "The earliest time the final deletion of the data can start; absent like `dataStatus`.",
                readOnly: true,
              },
              unconfirmedServices: {
                type: "array",
                items: { type: "string" },
                description:
                  "While `being_deleted`: the services that have not confirmed that they deleted the data. The platform deletes the permissions and relationships only once it is empty.",
                readOnly: true,
              },
            },
          },
          TenantProducts: {
            type: "object",
            required: ["type", "id", "attributes"],
            properties: {
              type: { const: "products" },
              id: { type: "string", description: "The product slug." },
              attributes: { $ref: "#/components/schemas/TenantProductsAttributes" },
              links: { type: "object", properties: { self: { type: "string" } } },
            },
          },
          TenantProductsDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { $ref: "#/components/schemas/TenantProducts" },
            },
          },
          TenantProductsListDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { type: "array", items: { $ref: "#/components/schemas/TenantProducts" } },
              links: { $ref: "#/components/schemas/ListLinks" },
              meta: { $ref: "#/components/schemas/ListMeta" },
            },
          },
          TenantProductsUpdateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "id", "attributes"],
                properties: {
                  type: { const: "products" },
                  id: { type: "string", description: "The product slug." },
                  attributes: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      enabled: {
                        type: "boolean",
                        description:
                          "`true` enables the product for the tenant, `false` disables it: nobody in the tenant can use it from then on, and its data and permissions are kept for at least 30 days.",
                      },
                      dataStatus: {
                        type: "string",
                        enum: ["kept", "being_deleted"],
                        description:
                          "`being_deleted` starts the final deletion of a disabled product's data, which cannot be undone (30 days after it was disabled, else 409). `kept` changes nothing and is 409 once the deletion started.",
                      },
                    },
                  },
                },
              },
            },
          },
          ProductsListDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { type: "array", items: { $ref: "#/components/schemas/Products" } },
              links: { $ref: "#/components/schemas/ListLinks" },
              meta: { $ref: "#/components/schemas/ListMeta" },
            },
          },
          CustomerServicesAttributes: {
            type: "object",
            properties: {
              slug: {
                type: "string",
                pattern: "^x-[a-z0-9][a-z0-9-]{0,60}$",
                description:
                  "`x-` and a name, unique in the organization; set when registering, never changes.",
              },
              name: {
                type: "string",
                minLength: 1,
                maxLength: 100,
                description: "Name the administration shows; the slug when none was given at registration.",
              },
              url: {
                type: "string",
                format: "uri",
                maxLength: 2048,
                description: "Base URL of the service, `https`.",
              },
              certificateAuthority: {
                type: "string",
                minLength: 1,
                maxLength: 65536,
                description: "PEM of the certificate authority of the service's server certificate.",
              },
              status: { type: "string", enum: ["active", "disabled"] },
              createdAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
              updatedAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
            },
          },
          CustomerServicesRelationships: {
            type: "object",
            properties: {
              serviceAccount: {
                type: "object",
                description:
                  "The service account of the organization with whose access token the service delivers its events; `null` when it delivers none. An account belongs to at most one customer service.",
                required: ["data"],
                properties: {
                  data: {
                    oneOf: [
                      {
                        type: "object",
                        required: ["type", "id"],
                        properties: {
                          type: { const: "service-accounts" },
                          id: { $ref: "#/components/schemas/Id" },
                        },
                      },
                      { type: "null" },
                    ],
                  },
                },
              },
            },
          },
          CustomerServices: {
            type: "object",
            required: ["type", "id", "attributes"],
            properties: {
              type: { const: "customer-services" },
              id: { $ref: "#/components/schemas/Id" },
              attributes: { $ref: "#/components/schemas/CustomerServicesAttributes" },
              relationships: { $ref: "#/components/schemas/CustomerServicesRelationships" },
              links: { type: "object", properties: { self: { type: "string" } } },
            },
          },
          CustomerServicesDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { $ref: "#/components/schemas/CustomerServices" },
              included: { type: "array", items: { type: "object" } },
            },
          },
          CustomerServicesListDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { type: "array", items: { $ref: "#/components/schemas/CustomerServices" } },
              included: { type: "array", items: { type: "object" } },
              links: { $ref: "#/components/schemas/ListLinks" },
              meta: { $ref: "#/components/schemas/ListMeta" },
            },
          },
          CustomerServicesCreateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "attributes"],
                properties: {
                  type: { const: "customer-services" },
                  attributes: {
                    type: "object",
                    required: ["slug", "url", "certificateAuthority"],
                    properties: {
                      slug: { type: "string", pattern: "^x-[a-z0-9][a-z0-9-]{0,60}$" },
                      name: {
                        type: "string",
                        minLength: 1,
                        maxLength: 100,
                        description: "The slug when left out.",
                      },
                      url: { type: "string", format: "uri", maxLength: 2048 },
                      certificateAuthority: { type: "string", minLength: 1, maxLength: 65536 },
                      status: { type: "string", enum: ["active", "disabled"] },
                    },
                  },
                  relationships: { $ref: "#/components/schemas/CustomerServicesRelationships" },
                },
              },
            },
          },
          CustomerServicesUpdateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "id"],
                properties: {
                  type: { const: "customer-services" },
                  id: { $ref: "#/components/schemas/Id" },
                  attributes: {
                    type: "object",
                    properties: {
                      name: { type: "string", minLength: 1, maxLength: 100 },
                      url: { type: "string", format: "uri", maxLength: 2048 },
                      certificateAuthority: { type: "string", minLength: 1, maxLength: 65536 },
                      status: { type: "string", enum: ["active", "disabled"] },
                    },
                  },
                  relationships: { $ref: "#/components/schemas/CustomerServicesRelationships" },
                },
              },
            },
          },
          GatewayRoutesAttributes: {
            type: "object",
            properties: {
              service: {
                type: "string",
                readOnly: true,
                description: "Slug of the service that registered the route: always the calling service.",
              },
              target: {
                type: "string",
                pattern: "^[a-z][a-z0-9-]{0,62}$",
                description:
                  "Name of the target, the path segment after `proxy/`, unique per service; set when registering, never changes.",
              },
              url: {
                type: "string",
                format: "uri",
                maxLength: 2048,
                description: "Base URL of the target, `https`.",
              },
              certificateAuthority: {
                type: ["string", "null"],
                minLength: 1,
                maxLength: 65536,
                description:
                  "PEM of the certificate authority of the target's server certificate; `null` for a public one.",
              },
              isEnabled: {
                type: "boolean",
                description: "Whether the gateway forwards calls; a route that is off answers 404 there.",
              },
              createdAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
              updatedAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
            },
          },
          GatewayRoutes: {
            type: "object",
            required: ["type", "id", "attributes"],
            properties: {
              type: { const: "gateway-routes" },
              id: { $ref: "#/components/schemas/Id" },
              attributes: { $ref: "#/components/schemas/GatewayRoutesAttributes" },
              links: { type: "object", properties: { self: { type: "string" } } },
            },
          },
          GatewayRoutesDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { $ref: "#/components/schemas/GatewayRoutes" },
              included: { type: "array", items: { type: "object" } },
            },
          },
          GatewayRoutesListDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { type: "array", items: { $ref: "#/components/schemas/GatewayRoutes" } },
              included: { type: "array", items: { type: "object" } },
              links: { $ref: "#/components/schemas/ListLinks" },
              meta: { $ref: "#/components/schemas/ListMeta" },
            },
          },
          GatewayRoutesCreateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "attributes"],
                properties: {
                  type: { const: "gateway-routes" },
                  attributes: {
                    type: "object",
                    required: ["target", "url"],
                    properties: {
                      target: { type: "string", pattern: "^[a-z][a-z0-9-]{0,62}$" },
                      url: { type: "string", format: "uri", maxLength: 2048 },
                      certificateAuthority: {
                        type: "string",
                        minLength: 1,
                        maxLength: 65536,
                        description: "A public authority when left out.",
                      },
                      isEnabled: { type: "boolean", description: "Off when left out." },
                    },
                  },
                },
              },
            },
          },
          GatewayRoutesUpdateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "id"],
                properties: {
                  type: { const: "gateway-routes" },
                  id: { $ref: "#/components/schemas/Id" },
                  attributes: {
                    type: "object",
                    properties: {
                      url: { type: "string", format: "uri", maxLength: 2048 },
                      certificateAuthority: { type: ["string", "null"], minLength: 1, maxLength: 65536 },
                      isEnabled: { type: "boolean" },
                    },
                  },
                },
              },
            },
          },
          CustomerModulesAttributes: {
            type: "object",
            properties: {
              slug: {
                type: "string",
                pattern: "^x-[a-z0-9][a-z0-9-]{0,60}$",
                description:
                  "`x-` and a name, unique in the organization; set when registering, never changes.",
              },
              name: { type: "string", minLength: 1, maxLength: 100 },
              description: { type: "string", maxLength: 500 },
              url: {
                type: "string",
                format: "uri",
                maxLength: 2048,
                description: "Base URL of the module's server, `https`.",
              },
              status: {
                type: "string",
                enum: ["active", "disabled"],
                description: "`disabled`: the module is off, not in the module list and not served.",
              },
              createdAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
              updatedAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
            },
          },
          CustomerModules: {
            type: "object",
            required: ["type", "id", "attributes"],
            properties: {
              type: { const: "customer-modules" },
              id: { $ref: "#/components/schemas/Id" },
              attributes: { $ref: "#/components/schemas/CustomerModulesAttributes" },
              links: { type: "object", properties: { self: { type: "string" } } },
            },
          },
          CustomerModulesDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { $ref: "#/components/schemas/CustomerModules" },
              included: { type: "array", items: { type: "object" } },
            },
          },
          CustomerModulesListDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { type: "array", items: { $ref: "#/components/schemas/CustomerModules" } },
              included: { type: "array", items: { type: "object" } },
              links: { $ref: "#/components/schemas/ListLinks" },
              meta: { $ref: "#/components/schemas/ListMeta" },
            },
          },
          CustomerModulesCreateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "attributes"],
                properties: {
                  type: { const: "customer-modules" },
                  attributes: {
                    type: "object",
                    required: ["slug", "name", "url"],
                    properties: {
                      slug: { type: "string", pattern: "^x-[a-z0-9][a-z0-9-]{0,60}$" },
                      name: { type: "string", minLength: 1, maxLength: 100 },
                      description: { type: "string", maxLength: 500 },
                      url: { type: "string", format: "uri", maxLength: 2048 },
                      status: { type: "string", enum: ["active", "disabled"] },
                    },
                  },
                },
              },
            },
          },
          CustomerModulesUpdateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "id", "attributes"],
                properties: {
                  type: { const: "customer-modules" },
                  id: { $ref: "#/components/schemas/Id" },
                  attributes: {
                    type: "object",
                    properties: {
                      name: { type: "string", minLength: 1, maxLength: 100 },
                      description: { type: "string", maxLength: 500 },
                      url: { type: "string", format: "uri", maxLength: 2048 },
                      status: { type: "string", enum: ["active", "disabled"] },
                    },
                  },
                },
              },
            },
          },
          LocalModulesAttributes: {
            type: "object",
            properties: {
              slug: {
                type: "string",
                maxLength: 63,
                pattern: "^[a-z][a-z0-9]*(-[a-z0-9]+)*$",
                description:
                  "The slug of the module it replaces for the user, or of a new module; unique for the user, never changes.",
              },
              url: {
                type: "string",
                format: "uri",
                maxLength: 2048,
                description:
                  "Origin of the module on the developer's machine: `http` or `https`, host `localhost` or `127.0.0.1`, with a port.",
              },
              enabled: { type: "boolean", description: "Whether the module is switched on for the user." },
              createdAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
              updatedAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
            },
          },
          LocalModules: {
            type: "object",
            required: ["type", "id", "attributes"],
            properties: {
              type: { const: "local-modules" },
              id: { $ref: "#/components/schemas/Id" },
              attributes: { $ref: "#/components/schemas/LocalModulesAttributes" },
              links: { type: "object", properties: { self: { type: "string" } } },
            },
          },
          LocalModulesDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { $ref: "#/components/schemas/LocalModules" },
              included: { type: "array", items: { type: "object" } },
            },
          },
          LocalModulesListDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { type: "array", items: { $ref: "#/components/schemas/LocalModules" } },
              included: { type: "array", items: { type: "object" } },
              links: { $ref: "#/components/schemas/ListLinks" },
              meta: { $ref: "#/components/schemas/ListMeta" },
            },
          },
          LocalModulesCreateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "attributes"],
                properties: {
                  type: { const: "local-modules" },
                  attributes: {
                    type: "object",
                    required: ["slug", "url"],
                    properties: {
                      slug: { type: "string", maxLength: 63, pattern: "^[a-z][a-z0-9]*(-[a-z0-9]+)*$" },
                      url: { type: "string", format: "uri", maxLength: 2048 },
                      enabled: { type: "boolean" },
                    },
                  },
                },
              },
            },
          },
          LocalModulesUpdateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "id", "attributes"],
                properties: {
                  type: { const: "local-modules" },
                  id: { $ref: "#/components/schemas/Id" },
                  attributes: {
                    type: "object",
                    properties: {
                      url: { type: "string", format: "uri", maxLength: 2048 },
                      enabled: { type: "boolean" },
                    },
                  },
                },
              },
            },
          },
          ModulesAttributes: {
            type: "object",
            properties: {
              name: { type: "string", readOnly: true },
              description: { type: "string", readOnly: true },
              source: {
                type: "string",
                enum: ["installation", "tenant"],
                description:
                  "`installation`: a product or extension of the configuration of the installation; `tenant`: a customer module.",
                readOnly: true,
              },
              position: {
                type: "integer",
                minimum: 0,
                description: "Place in the list; the module at the lowest position wins a conflict.",
                readOnly: true,
              },
            },
          },
          Modules: {
            type: "object",
            required: ["type", "id", "attributes"],
            properties: {
              type: { const: "modules" },
              id: { type: "string", description: "The slug of the module." },
              attributes: { $ref: "#/components/schemas/ModulesAttributes" },
            },
          },
          ModulesListDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { type: "array", items: { $ref: "#/components/schemas/Modules" } },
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

import { defineHandler, defineRouteMeta } from "nitro";
import { answerNotFound } from "../../services/answerNotFound.ts";

/** The pattern of an address: DNS labels with an optional port (`hostAddressSchema`). */
const HOST_PATTERN =
  "^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)*(:[1-9][0-9]{0,4})?$";

// The OpenAPI components only the operations of the module `tenancy` use
// (see `components.get.ts`); zod twins in `src/modules/tenancy/schemas/`.
defineRouteMeta({
  openAPI: {
    tags: ["internal"],
    summary: "Carrier of the OpenAPI components of the module tenancy; always 404",
    $global: {
      components: {
        schemas: {
          OrganizationsAttributes: {
            type: "object",
            description: "The customer's view of its tenant: same id, without the operator fields.",
            properties: {
              name: { type: "string", minLength: 1, maxLength: 120 },
              slug: {
                type: "string",
                description: "Short name of the organization, a DNS label.",
                readOnly: true,
              },
              host: { type: "string", description: "The full address of the organization.", readOnly: true },
              status: {
                type: "string",
                enum: ["active", "suspended"],
                description: "Changed by operators only.",
                readOnly: true,
              },
              defaultLocale: { type: "string", enum: ["en", "de"] },
              settings: {
                type: "object",
                properties: {
                  serviceAccounts: {
                    type: "object",
                    properties: {
                      onOwnerDeactivated: { type: "string", enum: ["suspend", "keep"], default: "suspend" },
                    },
                  },
                  security: {
                    type: "object",
                    properties: {
                      mfaRequired: {
                        type: "boolean",
                        default: false,
                        description:
                          "Every user who signs in with an email code needs an authenticator app; users without one enrol at their next sign-in. SSO sign-ins leave MFA to the identity provider.",
                      },
                    },
                  },
                },
              },
              createdAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
              updatedAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
            },
          },
          Organizations: {
            type: "object",
            required: ["type", "id", "attributes"],
            properties: {
              type: { const: "organizations" },
              id: {
                $ref: "#/components/schemas/Id",
                description: "The tenant id (`tenantId` in tokens and events).",
              },
              attributes: { $ref: "#/components/schemas/OrganizationsAttributes" },
              links: { type: "object", properties: { self: { type: "string" } } },
            },
          },
          OrganizationsDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { $ref: "#/components/schemas/Organizations" },
              included: { type: "array", items: { type: "object" } },
            },
          },
          OrganizationsUpdateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "id", "attributes"],
                properties: {
                  type: { const: "organizations" },
                  id: { $ref: "#/components/schemas/Id" },
                  attributes: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      name: { type: "string", minLength: 1, maxLength: 120 },
                      defaultLocale: { type: "string", enum: ["en", "de"] },
                      settings: {
                        type: "object",
                        properties: {
                          serviceAccounts: {
                            type: "object",
                            properties: {
                              onOwnerDeactivated: {
                                type: "string",
                                enum: ["suspend", "keep"],
                                default: "suspend",
                              },
                            },
                          },
                          security: {
                            type: "object",
                            properties: {
                              mfaRequired: {
                                type: "boolean",
                                default: false,
                                description:
                                  "Every user who signs in with an email code needs an authenticator app; users without one enrol at their next sign-in. SSO sign-ins leave MFA to the identity provider.",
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
          },
          TenantsListDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { type: "array", items: { $ref: "#/components/schemas/Tenants" } },
              included: { type: "array", items: { type: "object" } },
              links: { $ref: "#/components/schemas/ListLinks" },
              meta: { $ref: "#/components/schemas/ListMeta" },
            },
          },
          TenantsCreateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "attributes"],
                properties: {
                  type: { const: "tenants" },
                  attributes: {
                    type: "object",
                    properties: {
                      name: { type: "string", minLength: 1, maxLength: 120 },
                      slug: {
                        type: "string",
                        pattern: "^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$",
                        description: "Short name of the tenant, a DNS label; unique in the installation.",
                      },
                      host: {
                        type: "string",
                        maxLength: 253,
                        pattern: HOST_PATTERN,
                        description:
                          "The full address of the tenant, `host` or `host:port`; unique in the installation. Without it the address is `<slug>.<baseDomain>`, which needs `platform.baseDomain`.",
                      },
                      status: {
                        type: "string",
                        enum: ["active", "suspended"],
                        description: "Changed by operators only.",
                      },
                      ownerEmail: {
                        type: "string",
                        format: "email",
                        writeOnly: true,
                        description: "Operators, on create: receives the owner invitation.",
                      },
                      defaultLocale: { type: "string", enum: ["en", "de"] },
                      settings: {
                        type: "object",
                        properties: {
                          serviceAccounts: {
                            type: "object",
                            properties: {
                              onOwnerDeactivated: {
                                type: "string",
                                enum: ["suspend", "keep"],
                                default: "suspend",
                              },
                            },
                          },
                          security: {
                            type: "object",
                            properties: {
                              mfaRequired: {
                                type: "boolean",
                                default: false,
                                description:
                                  "Every user who signs in with an email code needs an authenticator app; users without one enrol at their next sign-in. SSO sign-ins leave MFA to the identity provider.",
                              },
                            },
                          },
                        },
                      },
                    },
                    required: ["name", "slug", "ownerEmail"],
                  },
                },
              },
            },
          },
          DeletionConfirmationsCreateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "attributes"],
                properties: {
                  type: { const: "deletion-confirmations" },
                  attributes: {
                    type: "object",
                    additionalProperties: false,
                    required: ["eventType"],
                    properties: {
                      eventType: {
                        type: "string",
                        enum: ["platform.tenant.purge_due", "platform.product.purge_due"],
                        description: "The event the service has handled.",
                      },
                    },
                  },
                },
              },
            },
          },
          DeletionConfirmationsDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "id", "attributes"],
                properties: {
                  type: { const: "deletion-confirmations" },
                  id: { $ref: "#/components/schemas/Id" },
                  attributes: {
                    type: "object",
                    required: ["service", "eventType", "confirmedAt"],
                    properties: {
                      service: { type: "string", description: "Slug of the service that confirmed." },
                      eventType: {
                        type: "string",
                        enum: ["platform.tenant.purge_due", "platform.product.purge_due"],
                      },
                      confirmedAt: { $ref: "#/components/schemas/Timestamp" },
                    },
                  },
                },
              },
            },
          },
          DeletionConfirmationStatesDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "id", "attributes"],
                properties: {
                  type: { const: "deletion-confirmations" },
                  id: { $ref: "#/components/schemas/Id" },
                  attributes: {
                    type: "object",
                    properties: {
                      service: { type: "string", description: "Slug of the service." },
                      eventType: {
                        type: "string",
                        enum: ["platform.tenant.purge_due", "platform.product.purge_due"],
                      },
                      confirmedAt: {
                        oneOf: [{ $ref: "#/components/schemas/Timestamp" }, { type: "null" }],
                        description: "`null` while the platform waits for the confirmation.",
                      },
                    },
                  },
                },
              },
            },
          },
          TenantsUpdateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "id", "attributes"],
                properties: {
                  type: { const: "tenants" },
                  id: { $ref: "#/components/schemas/Id" },
                  attributes: {
                    type: "object",
                    properties: {
                      name: { type: "string", minLength: 1, maxLength: 120 },
                      status: {
                        type: "string",
                        enum: ["active", "suspended", "deletion_due", "being_deleted"],
                        description:
                          "Changed by operators only. `active` and `suspended`: reactivate and suspend. `deletion_due` marks the tenant for deletion (from `active` or `suspended`); `suspended` cancels the deletion; `being_deleted` starts the final deletion, which cannot be undone (from `deletion_due`, 30 days after the mark, else 409).",
                      },
                      defaultLocale: { type: "string", enum: ["en", "de"] },
                      settings: {
                        type: "object",
                        properties: {
                          serviceAccounts: {
                            type: "object",
                            properties: {
                              onOwnerDeactivated: {
                                type: "string",
                                enum: ["suspend", "keep"],
                                default: "suspend",
                              },
                            },
                          },
                          security: {
                            type: "object",
                            properties: {
                              mfaRequired: {
                                type: "boolean",
                                default: false,
                                description:
                                  "Every user who signs in with an email code needs an authenticator app; users without one enrol at their next sign-in. SSO sign-ins leave MFA to the identity provider.",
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
          },
        },
      },
    },
  },
});

/** Answers like an unknown path: this route only carries the components above. */
export default defineHandler(answerNotFound);

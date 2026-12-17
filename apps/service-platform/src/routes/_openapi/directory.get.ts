import { defineHandler, defineRouteMeta } from "nitro";
import { answerNotFound } from "../../services/answerNotFound.ts";

// The OpenAPI components only the operations of the module `directory` use
// (see `components.get.ts`); zod twins in `src/modules/directory/schemas/`.
defineRouteMeta({
  openAPI: {
    tags: ["internal"],
    summary: "Carrier of the OpenAPI components of the module directory; always 404",
    $global: {
      components: {
        schemas: {
          UsersListDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { type: "array", items: { $ref: "#/components/schemas/Users" } },
              included: { type: "array", items: { type: "object" } },
              links: { $ref: "#/components/schemas/ListLinks" },
              meta: { $ref: "#/components/schemas/ListMeta" },
            },
          },
          UsersCreateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "attributes"],
                properties: {
                  type: { const: "users" },
                  attributes: {
                    type: "object",
                    properties: {
                      email: { type: "string", format: "email" },
                      displayName: { type: "string", minLength: 1, maxLength: 120 },
                      locale: { type: "string", enum: ["en", "de"] },
                      status: {
                        type: "string",
                        enum: ["active", "deactivated"],
                        description: "`invited` users exist only as invitations.",
                      },
                      breakGlass: {
                        type: "boolean",
                        description:
                          "May sign in with an email code even where SSO is enforced; always needs MFA.",
                      },
                      externalId: { type: ["string", "null"], maxLength: 255 },
                    },
                    required: ["email", "displayName"],
                  },
                  relationships: {
                    type: "object",
                    properties: {
                      roles: {
                        $ref: "#/components/schemas/RoleLinkageDocument",
                        description:
                          "Roles assigned directly, in the same request (`meta.includeSubteams` is 422 here).",
                      },
                      teams: {
                        type: "object",
                        required: ["data"],
                        properties: {
                          data: { type: "array", items: { $ref: "#/components/schemas/TeamIdentifier" } },
                        },
                        description: "Teams the user joins, in the same request.",
                      },
                    },
                  },
                },
              },
              meta: { $ref: "#/components/schemas/UserCreateMeta" },
            },
          },
          UsersUpdateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "id", "attributes"],
                properties: {
                  type: { const: "users" },
                  id: { $ref: "#/components/schemas/Id" },
                  attributes: {
                    type: "object",
                    properties: {
                      displayName: { type: "string", minLength: 1, maxLength: 120 },
                      locale: { type: "string", enum: ["en", "de"] },
                      status: {
                        type: "string",
                        enum: ["active", "deactivated"],
                        description: "`invited` users exist only as invitations.",
                      },
                      breakGlass: {
                        type: "boolean",
                        description:
                          "May sign in with an email code even where SSO is enforced; always needs MFA.",
                      },
                      externalId: {
                        type: ["string", "null"],
                        maxLength: 255,
                        description: "Locked while `managedBy` is set (409 `managed_externally`).",
                      },
                      managedBy: {
                        type: "null",
                        description: "Only `null`: releases the user from its connector.",
                      },
                    },
                  },
                },
              },
            },
          },
          InvitationsAttributes: {
            type: "object",
            properties: {
              email: { type: "string", format: "email" },
              status: { type: "string", enum: ["pending", "accepted", "expired", "revoked"] },
              expiresAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
              createdAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
            },
          },
          Invitations: {
            type: "object",
            required: ["type", "id", "attributes"],
            properties: {
              type: { const: "invitations" },
              id: { $ref: "#/components/schemas/Id" },
              attributes: { $ref: "#/components/schemas/InvitationsAttributes" },
              links: { type: "object", properties: { self: { type: "string" } } },
              relationships: {
                type: "object",
                properties: {
                  invitedBy: { $ref: "#/components/schemas/ToOne", description: "Links to `users`." },
                  user: { $ref: "#/components/schemas/ToOne", description: "Links to `users`." },
                  roles: {
                    $ref: "#/components/schemas/ToMany",
                    description: "Links to `roles` the user is assigned on acceptance.",
                  },
                  teams: {
                    $ref: "#/components/schemas/ToMany",
                    description: "Links to `teams` the user joins on acceptance.",
                  },
                },
              },
            },
          },
          InvitationsDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { $ref: "#/components/schemas/Invitations" },
              included: { type: "array", items: { type: "object" } },
            },
          },
          InvitationsListDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { type: "array", items: { $ref: "#/components/schemas/Invitations" } },
              included: { type: "array", items: { type: "object" } },
              links: { $ref: "#/components/schemas/ListLinks" },
              meta: { $ref: "#/components/schemas/ListMeta" },
            },
          },
          InvitationsCreateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "attributes"],
                properties: {
                  type: { const: "invitations" },
                  attributes: {
                    type: "object",
                    properties: {
                      email: { type: "string", format: "email" },
                      status: { type: "string", enum: ["pending", "accepted", "expired", "revoked"] },
                    },
                    required: ["email"],
                  },
                  relationships: {
                    type: "object",
                    properties: {
                      roles: {
                        $ref: "#/components/schemas/RoleLinkageDocument",
                        description:
                          "Roles assigned when the invitation is accepted (`meta.includeSubteams` is 422 here).",
                      },
                      teams: {
                        type: "object",
                        required: ["data"],
                        properties: {
                          data: { type: "array", items: { $ref: "#/components/schemas/TeamIdentifier" } },
                        },
                        description: "Teams the user joins when the invitation is accepted.",
                      },
                    },
                  },
                },
              },
            },
          },
          InvitationsUpdateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "id", "attributes"],
                properties: {
                  type: { const: "invitations" },
                  id: { $ref: "#/components/schemas/Id" },
                  attributes: {
                    type: "object",
                    properties: {
                      status: { type: "string", enum: ["pending", "accepted", "expired", "revoked"] },
                    },
                  },
                },
              },
            },
          },
          RoleIdentifier: {
            type: "object",
            required: ["type", "id"],
            properties: {
              type: { const: "roles" },
              id: { $ref: "#/components/schemas/Id" },
              meta: { $ref: "#/components/schemas/AssignmentMeta" },
            },
          },
          TeamIdentifier: {
            type: "object",
            required: ["type", "id"],
            properties: { type: { const: "teams" }, id: { $ref: "#/components/schemas/Id" } },
          },
          UserCreateMeta: {
            type: "object",
            properties: {
              sendWelcomeEmail: {
                type: "boolean",
                default: true,
                description:
                  "`false` creates the user without a welcome email, for bulk provisioning (SCIM). The user can still sign in with an email code.",
              },
            },
          },
          RoleLinkageDocument: {
            type: "object",
            required: ["data"],
            properties: { data: { type: "array", items: { $ref: "#/components/schemas/RoleIdentifier" } } },
          },
          RoleLinkageListDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { type: "array", items: { $ref: "#/components/schemas/RoleIdentifier" } },
              links: { $ref: "#/components/schemas/ListLinks" },
            },
          },
          TeamsAttributes: {
            type: "object",
            properties: {
              name: { type: "string", minLength: 1, maxLength: 120 },
              description: { type: "string", maxLength: 500 },
              externalId: {
                type: ["string", "null"],
                maxLength: 255,
                description:
                  "Id of the group in an identity provider (SCIM `externalId`), unique within the organization. Set by the connector, or by admins while `managedBy` is null.",
              },
              managedBy: {
                type: ["string", "null"],
                description:
                  "`null`, or the id of the connector (SCIM, Fundus Cloud) that maintains this team. Fields it maintains are locked (409 `managed_externally`); admins can only set it to `null` to release the team.",
                examples: [null, "019a2f64-7c1e-7b3a-9f2d-5c8e1a4b6d71"],
                readOnly: true,
              },
              createdAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
              updatedAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
            },
          },
          Teams: {
            type: "object",
            required: ["type", "id", "attributes"],
            properties: {
              type: { const: "teams" },
              id: { $ref: "#/components/schemas/Id" },
              attributes: { $ref: "#/components/schemas/TeamsAttributes" },
              links: { type: "object", properties: { self: { type: "string" } } },
              relationships: {
                type: "object",
                properties: {
                  members: {
                    $ref: "#/components/schemas/ToMany",
                    description: "Links to `users`, `service-accounts`.",
                  },
                  parent: {
                    $ref: "#/components/schemas/ToOne",
                    description: "Links to `teams`; null for a top-level team.",
                  },
                  subteams: {
                    $ref: "#/components/schemas/ToMany",
                    description: "Links to `teams`; read-only, set `parent` on the subteam.",
                    readOnly: true,
                  },
                  roles: {
                    $ref: "#/components/schemas/ToMany",
                    description: "Links to `roles` assigned directly; manage with `relationships/roles`.",
                  },
                  permissions: {
                    $ref: "#/components/schemas/ToMany",
                    description:
                      "Links to `permissions` given directly; manage with `relationships/permissions`.",
                  },
                },
              },
            },
          },
          TeamsDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { $ref: "#/components/schemas/Teams" },
              included: { type: "array", items: { type: "object" } },
            },
          },
          TeamsListDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { type: "array", items: { $ref: "#/components/schemas/Teams" } },
              included: { type: "array", items: { type: "object" } },
              links: { $ref: "#/components/schemas/ListLinks" },
              meta: { $ref: "#/components/schemas/ListMeta" },
            },
          },
          TeamsCreateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "attributes"],
                properties: {
                  type: { const: "teams" },
                  attributes: {
                    type: "object",
                    properties: {
                      name: { type: "string", minLength: 1, maxLength: 120 },
                      description: { type: "string", maxLength: 500 },
                      externalId: { type: ["string", "null"], maxLength: 255 },
                    },
                    required: ["name"],
                  },
                  relationships: {
                    type: "object",
                    properties: { parent: { $ref: "#/components/schemas/ToOne" } },
                  },
                },
              },
            },
          },
          TeamsUpdateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "id", "attributes"],
                properties: {
                  type: { const: "teams" },
                  id: { $ref: "#/components/schemas/Id" },
                  attributes: {
                    type: "object",
                    properties: {
                      name: { type: "string", minLength: 1, maxLength: 120 },
                      description: { type: "string", maxLength: 500 },
                      externalId: {
                        type: ["string", "null"],
                        maxLength: 255,
                        description: "Locked while `managedBy` is set (409 `managed_externally`).",
                      },
                      managedBy: {
                        type: "null",
                        description: "Only `null`: releases the team from its connector.",
                      },
                    },
                  },
                  relationships: {
                    type: "object",
                    properties: { parent: { $ref: "#/components/schemas/ToOne" } },
                  },
                },
              },
            },
          },
          ServiceAccountsAttributes: {
            type: "object",
            properties: {
              name: { type: "string", minLength: 1, maxLength: 120 },
              description: { type: "string", maxLength: 500 },
              status: { type: "string", enum: ["active", "suspended"] },
              expiresAt: {
                oneOf: [{ $ref: "#/components/schemas/Timestamp" }, { type: "null" }],
                description: "Optional; the account is suspended when it expires.",
              },
              createdAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
              updatedAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
            },
          },
          ServiceAccounts: {
            type: "object",
            required: ["type", "id", "attributes"],
            properties: {
              type: { const: "service-accounts" },
              id: { $ref: "#/components/schemas/Id" },
              attributes: { $ref: "#/components/schemas/ServiceAccountsAttributes" },
              links: { type: "object", properties: { self: { type: "string" } } },
              relationships: {
                type: "object",
                properties: {
                  owner: { $ref: "#/components/schemas/ToOne", description: "Links to `users`." },
                  teams: { $ref: "#/components/schemas/ToMany", description: "Links to `teams`." },
                  roles: {
                    $ref: "#/components/schemas/ToMany",
                    description: "Links to `roles` assigned directly; manage with `relationships/roles`.",
                  },
                  permissions: {
                    $ref: "#/components/schemas/ToMany",
                    description:
                      "Links to `permissions` given directly; manage with `relationships/permissions`.",
                  },
                  effectivePermissions: {
                    $ref: "#/components/schemas/ToMany",
                    description:
                      "Links to `permissions`; read-only. Every permission the principal holds, evaluated in SpiceDB: given directly, through roles (including `member`), and through teams and, where `includeSubteams` is set, their parent teams. A product's permissions count only while the product is enabled for the tenant.",
                    readOnly: true,
                  },
                },
              },
            },
          },
          ServiceAccountsDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { $ref: "#/components/schemas/ServiceAccounts" },
              included: { type: "array", items: { type: "object" } },
            },
          },
          ServiceAccountsListDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { type: "array", items: { $ref: "#/components/schemas/ServiceAccounts" } },
              included: { type: "array", items: { type: "object" } },
              links: { $ref: "#/components/schemas/ListLinks" },
              meta: { $ref: "#/components/schemas/ListMeta" },
            },
          },
          ServiceAccountsCreateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "attributes", "relationships"],
                properties: {
                  type: { const: "service-accounts" },
                  attributes: {
                    type: "object",
                    properties: {
                      name: { type: "string", minLength: 1, maxLength: 120 },
                      description: { type: "string", maxLength: 500 },
                      status: { type: "string", enum: ["active", "suspended"] },
                      expiresAt: {
                        oneOf: [{ $ref: "#/components/schemas/Timestamp" }, { type: "null" }],
                        description: "Optional; the account is suspended when it expires.",
                      },
                    },
                    required: ["name"],
                  },
                  relationships: {
                    type: "object",
                    required: ["owner"],
                    properties: { owner: { $ref: "#/components/schemas/ToOne" } },
                  },
                },
              },
            },
          },
          ServiceAccountsUpdateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "id", "attributes"],
                properties: {
                  type: { const: "service-accounts" },
                  id: { $ref: "#/components/schemas/Id" },
                  attributes: {
                    type: "object",
                    properties: {
                      name: { type: "string", minLength: 1, maxLength: 120 },
                      description: { type: "string", maxLength: 500 },
                      status: { type: "string", enum: ["active", "suspended"] },
                      expiresAt: {
                        oneOf: [{ $ref: "#/components/schemas/Timestamp" }, { type: "null" }],
                        description: "Optional; the account is suspended when it expires.",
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

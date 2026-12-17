import { defineHandler, defineRouteMeta } from "nitro";
import { answerNotFound } from "../../services/answerNotFound.ts";

// The OpenAPI components only the operations of the module `access` use
// (see `components.get.ts`); zod twins in `src/modules/access/schemas/`.
defineRouteMeta({
  openAPI: {
    tags: ["internal"],
    summary: "Carrier of the OpenAPI components of the module access; always 404",
    $global: {
      components: {
        schemas: {
          AssigneeIdentifier: {
            type: "object",
            required: ["type", "id"],
            properties: {
              type: { type: "string", enum: ["users", "teams", "service-accounts"] },
              id: { $ref: "#/components/schemas/Id" },
              meta: { $ref: "#/components/schemas/AssignmentMeta" },
            },
          },
          AssigneeLinkageDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { type: "array", items: { $ref: "#/components/schemas/AssigneeIdentifier" } },
              links: { $ref: "#/components/schemas/ListLinks" },
            },
          },
          RolesAttributes: {
            type: "object",
            properties: {
              name: { type: "string", minLength: 1, maxLength: 120 },
              description: { type: "string", maxLength: 500 },
              builtIn: {
                type: ["string", "null"],
                enum: ["owner", "admin", "member", null],
                description:
                  "`owner` holds every permission and cannot be changed. `admin` and `member` can change their permissions but not their name. `member` is held by every active user. Null: a custom role.",
                readOnly: true,
              },
              createdAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
              updatedAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
            },
          },
          Roles: {
            type: "object",
            required: ["type", "id", "attributes"],
            properties: {
              type: { const: "roles" },
              id: { $ref: "#/components/schemas/Id" },
              attributes: { $ref: "#/components/schemas/RolesAttributes" },
              links: { type: "object", properties: { self: { type: "string" } } },
              relationships: {
                type: "object",
                properties: {
                  permissions: {
                    $ref: "#/components/schemas/ToMany",
                    description: "Links to `permissions`.",
                  },
                  assignees: {
                    $ref: "#/components/schemas/ToMany",
                    description:
                      "Links to `users`, `teams`, `service-accounts`; read-only, only `links.related`.",
                    readOnly: true,
                  },
                },
              },
            },
          },
          RolesDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { $ref: "#/components/schemas/Roles" },
              included: { type: "array", items: { type: "object" } },
            },
          },
          RolesListDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { type: "array", items: { $ref: "#/components/schemas/Roles" } },
              included: { type: "array", items: { type: "object" } },
              links: { $ref: "#/components/schemas/ListLinks" },
              meta: { $ref: "#/components/schemas/ListMeta" },
            },
          },
          RolesCreateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "attributes"],
                properties: {
                  type: { const: "roles" },
                  attributes: {
                    type: "object",
                    properties: {
                      name: { type: "string", minLength: 1, maxLength: 120 },
                      description: { type: "string", maxLength: 500 },
                    },
                    required: ["name"],
                  },
                  relationships: {
                    type: "object",
                    properties: { permissions: { $ref: "#/components/schemas/PermissionLinkageDocument" } },
                  },
                },
              },
            },
          },
          RolesUpdateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "id"],
                properties: {
                  type: { const: "roles" },
                  id: { $ref: "#/components/schemas/Id" },
                  attributes: {
                    type: "object",
                    properties: {
                      name: { type: "string", minLength: 1, maxLength: 120 },
                      description: { type: "string", maxLength: 500 },
                    },
                  },
                  relationships: {
                    type: "object",
                    properties: {
                      permissions: {
                        $ref: "#/components/schemas/PermissionLinkageDocument",
                        description: "Replaces the role's whole set of permissions.",
                      },
                    },
                  },
                },
              },
            },
          },
          PermissionsAttributes: {
            type: "object",
            properties: {
              name: { type: "string", description: "Label in the caller's locale.", readOnly: true },
              description: { type: "string", readOnly: true },
              namespace: {
                type: "string",
                description: "`platform` or the product's slug.",
                examples: ["platform", "mcp_gateway"],
                readOnly: true,
              },
              isPeopleOnly: {
                type: "boolean",
                description:
                  "Only users may hold it: it cannot be given to a service account or team, and a role grants it only to the users among its assignees.",
                readOnly: true,
              },
            },
          },
          Permissions: {
            type: "object",
            required: ["type", "id", "attributes"],
            properties: {
              type: { const: "permissions" },
              id: { $ref: "#/components/schemas/PermissionId" },
              attributes: { $ref: "#/components/schemas/PermissionsAttributes" },
              links: { type: "object", properties: { self: { type: "string" } } },
              relationships: {
                type: "object",
                properties: {
                  product: {
                    $ref: "#/components/schemas/ToOne",
                    description: "Links to `products`; null for platform permissions.",
                  },
                  assignees: {
                    $ref: "#/components/schemas/ToMany",
                    description:
                      "Links to `users`, `teams`, `service-accounts` holding it directly; read-only, only `links.related`.",
                    readOnly: true,
                  },
                },
              },
            },
          },
          PermissionsDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { $ref: "#/components/schemas/Permissions" },
              included: { type: "array", items: { type: "object" } },
            },
          },
          PermissionsListDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { type: "array", items: { $ref: "#/components/schemas/Permissions" } },
              included: { type: "array", items: { type: "object" } },
              links: { $ref: "#/components/schemas/ListLinks" },
              meta: { $ref: "#/components/schemas/ListMeta" },
            },
          },
          SubjectRef: {
            type: "string",
            pattern: "^[a-z0-9_/-]+:[A-Za-z0-9_|=+-]+(#[a-z0-9_]+)?$",
            description: "`<type>:<id>` or `<type>:<id>#<relation>`.",
            examples: ["user:usr_1", "team:tea_1#member"],
          },
          EvaluationItem: {
            type: "object",
            required: ["resource", "permission"],
            properties: {
              resource: { $ref: "#/components/schemas/ObjectRef" },
              permission: { type: "string", pattern: "^([a-z][a-z0-9-]*\\.)?[a-z0-9_]+$" },
            },
            additionalProperties: false,
          },
          EvaluationsCreateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "attributes"],
                properties: {
                  type: { const: "evaluations" },
                  attributes: {
                    type: "object",
                    required: ["checks"],
                    properties: {
                      checks: {
                        type: "array",
                        minItems: 1,
                        maxItems: 500,
                        items: { $ref: "#/components/schemas/EvaluationItem" },
                      },
                    },
                  },
                },
              },
            },
          },
          EvaluationsDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "id", "attributes"],
                properties: {
                  type: { const: "evaluations" },
                  id: { type: "string", format: "uuid" },
                  attributes: {
                    type: "object",
                    required: ["results"],
                    properties: {
                      results: {
                        type: "array",
                        description: "One per check, in the order of `checks`.",
                        items: {
                          type: "object",
                          required: ["allowed"],
                          properties: { allowed: { type: "boolean" } },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          SubjectEvaluationItem: {
            type: "object",
            required: ["resource", "permission"],
            properties: {
              resource: { $ref: "#/components/schemas/ObjectRef" },
              permission: { type: "string", pattern: "^([a-z][a-z0-9-]*\\.)?[a-z0-9_]+$" },
              subject: { $ref: "#/components/schemas/SubjectRef", description: "Defaults to the caller." },
            },
            additionalProperties: false,
          },
          SubjectEvaluationsCreateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "attributes"],
                properties: {
                  type: { const: "subject-evaluations" },
                  attributes: {
                    type: "object",
                    required: ["checks"],
                    properties: {
                      checks: {
                        type: "array",
                        minItems: 1,
                        maxItems: 500,
                        items: { $ref: "#/components/schemas/SubjectEvaluationItem" },
                      },
                    },
                  },
                },
              },
            },
          },
          SubjectEvaluationsDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "id", "attributes"],
                properties: {
                  type: { const: "subject-evaluations" },
                  id: { type: "string", format: "uuid" },
                  attributes: {
                    type: "object",
                    required: ["results"],
                    properties: {
                      results: {
                        type: "array",
                        description: "One per check, in the order of `checks`.",
                        items: {
                          type: "object",
                          required: ["allowed"],
                          properties: { allowed: { type: "boolean" } },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          Relationship: {
            type: "object",
            required: ["resource", "relation", "subject"],
            properties: {
              resource: { $ref: "#/components/schemas/ObjectRef" },
              relation: { type: "string", pattern: "^[a-z0-9_]+$" },
              subject: { $ref: "#/components/schemas/SubjectRef" },
              expiresAt: {
                $ref: "#/components/schemas/Timestamp",
                description: "Optional expiring relationship.",
              },
            },
          },
          RelationshipsAttributes: {
            type: "object",
            description: "The members of `Relationship`; `fields[relationships]` leaves some out.",
            properties: {
              resource: { $ref: "#/components/schemas/ObjectRef" },
              relation: { type: "string", pattern: "^[a-z0-9_]+$" },
              subject: { $ref: "#/components/schemas/SubjectRef" },
              expiresAt: { $ref: "#/components/schemas/Timestamp" },
            },
          },
          RelationshipsListDocument: {
            type: "object",
            required: ["data", "links"],
            properties: {
              data: {
                type: "array",
                items: {
                  type: "object",
                  required: ["type", "id"],
                  properties: {
                    type: { const: "relationships" },
                    id: { type: "string", description: "`<resource>#<relation>@<subject>`." },
                    attributes: { $ref: "#/components/schemas/RelationshipsAttributes" },
                  },
                },
              },
              links: { $ref: "#/components/schemas/ListLinks" },
            },
          },
          ResourcesListDocument: {
            type: "object",
            required: ["data", "links"],
            properties: {
              data: {
                type: "array",
                items: {
                  type: "object",
                  required: ["type", "id"],
                  properties: {
                    type: { const: "resources" },
                    id: { type: "string", description: "The id of the resource within `resourceType`." },
                    attributes: {
                      type: "object",
                      properties: { resourceType: { type: "string", examples: ["mcp_gateway/server"] } },
                    },
                  },
                },
              },
              links: { $ref: "#/components/schemas/ListLinks" },
            },
          },
          SubjectResourcesListDocument: {
            type: "object",
            required: ["data", "links"],
            properties: {
              data: {
                type: "array",
                items: {
                  type: "object",
                  required: ["type", "id"],
                  properties: {
                    type: { const: "subject-resources" },
                    id: { type: "string", description: "The id of the resource within `resourceType`." },
                    attributes: {
                      type: "object",
                      properties: { resourceType: { type: "string", examples: ["mcp_gateway/server"] } },
                    },
                  },
                },
              },
              links: { $ref: "#/components/schemas/ListLinks" },
            },
          },
          RelationshipUpdate: {
            type: "object",
            required: ["operation", "relationship"],
            properties: {
              operation: { type: "string", enum: ["touch", "create", "delete"] },
              relationship: { $ref: "#/components/schemas/Relationship" },
            },
          },
          RelationshipUpdatesCreateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "attributes"],
                properties: {
                  type: { const: "relationship-updates" },
                  attributes: {
                    type: "object",
                    required: ["updates"],
                    properties: {
                      updates: {
                        type: "array",
                        minItems: 1,
                        maxItems: 1000,
                        items: { $ref: "#/components/schemas/RelationshipUpdate" },
                      },
                    },
                  },
                },
              },
            },
          },
          RelationshipUpdatesDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "id"],
                properties: {
                  type: { const: "relationship-updates" },
                  id: { type: "string", format: "uuid" },
                },
              },
            },
          },
        },
        responses: {
          AuthzForbidden: {
            description:
              "The permission of the operation is missing (`code`: `permission_missing`), or a resource type outside the caller's namespaces or an object of another organization (`code`: `permission_not_held`).",
            content: {
              "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ErrorDocument" } },
            },
          },
          AuthzConflict: {
            description:
              "A `create` update names a relationship that exists; nothing was written (`code`: `conflict`).",
            content: {
              "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ErrorDocument" } },
            },
          },
          RelationshipsWritten: {
            description: "Written.",
            headers: { "Fundus-ZedToken": { $ref: "#/components/headers/FundusZedToken" } },
          },
        },
        parameters: {
          Consistency: {
            name: "Fundus-Consistency",
            in: "header",
            schema: { type: "string", pattern: "^(full|at-least-as-fresh=.+)$" },
            description:
              "Default: minimize latency. `at-least-as-fresh=<ZedToken>` with the ZedToken stored with a resource, or `full`.",
          },
          RelationshipResourceType: {
            name: "filter[resourceType]",
            in: "query",
            schema: { type: "string", pattern: "^[a-z0-9_/-]+$" },
          },
          RelationshipResourceTypeRequired: {
            name: "filter[resourceType]",
            in: "query",
            required: true,
            schema: { type: "string", pattern: "^[a-z0-9_/-]+$" },
          },
          RelationshipResourceId: { name: "filter[resourceId]", in: "query", schema: { type: "string" } },
          RelationshipRelation: { name: "filter[relation]", in: "query", schema: { type: "string" } },
          RelationshipSubject: {
            name: "filter[subject]",
            in: "query",
            schema: { $ref: "#/components/schemas/SubjectRef" },
          },
        },
        headers: {
          FundusZedToken: {
            schema: { type: "string" },
            description:
              "ZedToken of the write. Store it with the resource and send it as `Fundus-Consistency: at-least-as-fresh=<ZedToken>` on later checks.",
          },
        },
      },
    },
  },
});

/** Answers like an unknown path: this route only carries the components above. */
export default defineHandler(answerNotFound);

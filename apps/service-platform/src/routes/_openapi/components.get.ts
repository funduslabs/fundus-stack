import { defineHandler, defineRouteMeta } from "nitro";
import { answerNotFound } from "../../services/answerNotFound.ts";

// The shared OpenAPI components of the platform API (ADR G-0013 §1.3):
// security schemes, schemas, responses, parameters and headers that
// operations of more than one module reference with
// `$ref: "#/components/..."`. Nitro reads route metadata only from route
// files and merges every `$global.components` into `/_openapi.json`, so
// this route and its siblings in `_openapi/` (one per module, with the
// components only that module's operations use) exist to carry them; they
// answer 404 like an unknown path. Their own paths, `/_openapi/…`, are
// internal and are left out of the snapshot. Only literals survive Nitro's
// static read: no identifiers, spreads, template strings, calls or negative
// numbers. Every schema with a zod twin has it named after the component
// (`OrganizationsDocument` -> `organizationsDocumentSchema`).
defineRouteMeta({
  openAPI: {
    tags: ["internal"],
    summary: "Carrier of the shared OpenAPI components; always 404",
    $global: {
      components: {
        securitySchemes: {
          sessionCookie: {
            type: "apiKey",
            in: "cookie",
            name: "__Host-fundus_session",
            description:
              "httpOnly, Secure, SameSite=Lax session cookie of the tenant origin. A request with it and a method other than GET, HEAD and OPTIONS needs an `Origin` header naming the requested host, else `403` `forbidden`.",
          },
          operatorSession: {
            type: "apiKey",
            in: "cookie",
            name: "__Host-fundus_operator_session",
            description:
              "httpOnly, Secure, SameSite=Lax session cookie of an operator, set only on the operator address. A request with it and a method other than GET, HEAD and OPTIONS needs an `Origin` header naming the requested host, else `403` `forbidden`.",
          },
          bearerToken: {
            type: "http",
            scheme: "bearer",
            description:
              "Opaque access token (`fcat_…`) of a service account, issued by the `client_credentials` grant at `/auth/oauth/token`.",
          },
          productJwt: {
            type: "http",
            scheme: "bearer",
            bearerFormat: "JWT",
            description:
              "Calls of services: a JWT with `aud: platform` from the token exchange grant (`sub` the principal, `act` the service), from the jwt-bearer grant (`sub` the user, `act` the service), or the JWT of a service for itself (`aud: platform`, `sub` the slug of the service) from the client credentials grant at `/auth/oauth/token`, with the tenant named as `resource=urn:fundus:tenant:<tenantId>` (`ClientCredentialsRequest`, `TokenExchangeRequest`, `JwtBearerRequest`).",
          },
          oauthAccessToken: {
            type: "http",
            scheme: "bearer",
            description: "Opaque OAuth access token of a grant with `openid`.",
          },
          oauth: {
            type: "oauth2",
            description: "The authorization server described by this document.",
            flows: {
              authorizationCode: {
                authorizationUrl: "https://acme.example.com/api/platform/v1/auth/oauth/authorize",
                tokenUrl: "https://acme.example.com/api/platform/v1/auth/oauth/token",
                refreshUrl: "https://acme.example.com/api/platform/v1/auth/oauth/token",
                scopes: {
                  openid: "Sign in with Fundus; issues an ID token.",
                  profile: "`name` and `locale` in the ID token and userinfo.",
                  email: "`email` and `email_verified` in the ID token and userinfo.",
                },
              },
              clientCredentials: {
                tokenUrl: "https://acme.example.com/api/platform/v1/auth/oauth/token",
                scopes: {},
              },
            },
          },
        },
        schemas: {
          Id: {
            type: "string",
            description: "Globally unique id of a resource (UUIDv7).",
            format: "uuid",
          },
          Timestamp: {
            type: "string",
            format: "date-time",
            pattern: "Z$",
            description: "RFC 3339 in UTC, ending in `Z`.",
            examples: ["2026-01-31T09:30:00.000Z"],
          },
          ResourceIdentifier: {
            type: "object",
            required: ["type", "id"],
            properties: { type: { type: "string" }, id: { type: "string" } },
          },
          ToOne: {
            type: "object",
            properties: {
              data: { oneOf: [{ $ref: "#/components/schemas/ResourceIdentifier" }, { type: "null" }] },
            },
          },
          ToMany: {
            type: "object",
            properties: {
              data: { type: "array", items: { $ref: "#/components/schemas/ResourceIdentifier" } },
            },
          },
          ListLinks: {
            type: "object",
            properties: {
              self: { type: "string" },
              prev: { type: ["string", "null"] },
              next: { type: ["string", "null"] },
            },
          },
          ListMeta: {
            type: "object",
            properties: { page: { type: "object", properties: { rangeTruncated: { type: "boolean" } } } },
          },
          SecretMeta: {
            type: "object",
            required: ["secret"],
            properties: { secret: { type: "string", description: "Shown exactly once." } },
          },
          Error: {
            type: "object",
            required: ["status", "code", "title", "detail"],
            properties: {
              id: { type: "string" },
              status: { type: "string", examples: ["404"] },
              code: {
                type: "string",
                description: "FundusError code from @fundusstack/core.",
                examples: ["not_found"],
              },
              title: { type: "string" },
              detail: { type: "string" },
              source: {
                type: "object",
                properties: {
                  pointer: { type: "string" },
                  parameter: { type: "string" },
                  header: { type: "string" },
                },
              },
              meta: { type: "object", properties: { traceId: { type: "string" } } },
            },
          },
          ErrorDocument: {
            type: "object",
            required: ["errors"],
            properties: { errors: { type: "array", items: { $ref: "#/components/schemas/Error" } } },
          },
          TenantsAttributes: {
            description: "The operator's view of an organization, as a tenant.",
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
                description: "The full address of the tenant, `host` or `host:port`.",
                readOnly: true,
              },
              status: {
                type: "string",
                enum: ["setting_up", "active", "suspended", "deletion_due", "being_deleted"],
                description:
                  "`setting_up` until the roles and the relationships of the tenant exist, then `active`; operators suspend and reactivate it. `deletion_due`: marked for deletion, shut like a suspended one, until an operator cancels or starts the final deletion. `being_deleted`: the platform waits for every service to confirm and then deletes it; nothing can be changed any more.",
              },
              markedForDeletionAt: {
                $ref: "#/components/schemas/Timestamp",
                description:
                  "When the tenant was marked for deletion; absent unless it is `deletion_due` or `being_deleted`.",
                readOnly: true,
              },
              finalDeletionAllowedAt: {
                $ref: "#/components/schemas/Timestamp",
                description:
                  "From when on the final deletion can be started, 30 days after the tenant was marked.",
                readOnly: true,
              },
              unconfirmedServices: {
                type: "array",
                items: { type: "string" },
                description:
                  "While the tenant is `being_deleted`: the slugs of the services that have not confirmed yet. It is deleted only once this list is empty.",
                readOnly: true,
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
          Tenants: {
            type: "object",
            required: ["type", "id", "attributes"],
            properties: {
              type: { const: "tenants" },
              id: { $ref: "#/components/schemas/Id" },
              attributes: { $ref: "#/components/schemas/TenantsAttributes" },
              links: { type: "object", properties: { self: { type: "string" } } },
            },
          },
          TenantsDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { $ref: "#/components/schemas/Tenants" },
              included: { type: "array", items: { type: "object" } },
            },
          },
          UsersAttributes: {
            type: "object",
            properties: {
              email: { type: "string", format: "email" },
              displayName: { type: "string", minLength: 1, maxLength: 120 },
              locale: { type: "string", enum: ["en", "de"] },
              theme: {
                type: "string",
                enum: ["system", "light", "dark"],
                description:
                  "The console theme the user chose; absent until they choose one. Only the user sets it, with `PATCH /auth/me`.",
              },
              status: {
                type: "string",
                enum: ["active", "deactivated"],
                description: "`invited` users exist only as invitations.",
              },
              breakGlass: {
                type: "boolean",
                description: "May sign in with an email code even where SSO is enforced; always needs MFA.",
              },
              externalId: {
                type: ["string", "null"],
                maxLength: 255,
                description:
                  "Id of the user in an identity provider (SCIM `externalId`), unique within the organization. Set by the connector, or by admins while `managedBy` is null.",
              },
              managedBy: {
                type: ["string", "null"],
                description:
                  "`null`, or the id of the connector (SCIM, Fundus Cloud) that maintains this user. Fields it maintains are locked (409 `managed_externally`); admins can only set it to `null` to release the user.",
                examples: [null, "019a2f64-7c1e-7b3a-9f2d-5c8e1a4b6d71"],
                readOnly: true,
              },
              mfaEnabled: {
                type: "boolean",
                description: "Has at least one active authenticator app.",
                readOnly: true,
              },
              lastSignInAt: {
                oneOf: [{ $ref: "#/components/schemas/Timestamp" }, { type: "null" }],
                readOnly: true,
              },
              createdAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
              updatedAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
            },
          },
          Users: {
            type: "object",
            required: ["type", "id", "attributes"],
            properties: {
              type: { const: "users" },
              id: { $ref: "#/components/schemas/Id" },
              attributes: { $ref: "#/components/schemas/UsersAttributes" },
              links: { type: "object", properties: { self: { type: "string" } } },
              relationships: {
                type: "object",
                properties: {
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
          UsersDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { $ref: "#/components/schemas/Users" },
              included: { type: "array", items: { type: "object" } },
            },
          },
          PermissionId: {
            type: "string",
            pattern: "^[a-z][a-z0-9-]*\\.[a-z][a-z0-9_]*$",
            description: "`<slug>.<name>`: `platform` or a product slug, then the name in snake case.",
            examples: ["platform.manage_users", "mcp-gateway.use"],
          },
          AssignmentMeta: {
            type: "object",
            properties: {
              includeSubteams: {
                type: "boolean",
                default: false,
                description:
                  "Teams only (422 elsewhere): the assignment also applies to the members of every subteam, at any depth.",
              },
              assignedAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
            },
          },
          PermissionIdentifier: {
            type: "object",
            required: ["type", "id"],
            properties: {
              type: { const: "permissions" },
              id: { $ref: "#/components/schemas/PermissionId" },
              meta: { $ref: "#/components/schemas/AssignmentMeta" },
            },
          },
          PermissionLinkageDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { type: "array", items: { $ref: "#/components/schemas/PermissionIdentifier" } },
            },
          },
          PermissionLinkageListDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { type: "array", items: { $ref: "#/components/schemas/PermissionIdentifier" } },
              links: { $ref: "#/components/schemas/ListLinks" },
            },
          },
          ObjectRef: {
            type: "string",
            pattern: "^[a-z0-9_/-]+:[A-Za-z0-9_|=+-]+$",
            description: "`<type>:<id>`, e.g. `mcp_gateway/server:srv_1`.",
            examples: ["mcp_gateway/server:srv_1"],
          },
          AuthorizationServerMetadata: {
            type: "object",
            required: [
              "issuer",
              "authorization_endpoint",
              "token_endpoint",
              "jwks_uri",
              "registration_endpoint",
              "revocation_endpoint",
              "response_types_supported",
              "grant_types_supported",
              "code_challenge_methods_supported",
              "token_endpoint_auth_methods_supported",
            ],
            properties: {
              issuer: { type: "string" },
              authorization_endpoint: { type: "string" },
              token_endpoint: { type: "string" },
              jwks_uri: { type: "string" },
              registration_endpoint: { type: "string" },
              revocation_endpoint: { type: "string" },
              userinfo_endpoint: { type: "string" },
              scopes_supported: { type: "array", items: { type: "string" } },
              response_types_supported: { type: "array", items: { type: "string" } },
              response_modes_supported: { type: "array", items: { type: "string" } },
              grant_types_supported: { type: "array", items: { type: "string" } },
              code_challenge_methods_supported: { type: "array", items: { type: "string" } },
              token_endpoint_auth_methods_supported: { type: "array", items: { type: "string" } },
              token_endpoint_auth_signing_alg_values_supported: { type: "array", items: { type: "string" } },
              revocation_endpoint_auth_methods_supported: { type: "array", items: { type: "string" } },
              revocation_endpoint_auth_signing_alg_values_supported: {
                type: "array",
                items: { type: "string" },
              },
              authorization_response_iss_parameter_supported: { type: "boolean" },
              service_documentation: { type: "string" },
            },
          },
        },
        responses: {
          BadRequest: {
            description: "Invalid query parameters or document (`code`: `invalid_request`).",
            content: {
              "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ErrorDocument" } },
            },
          },
          Unauthorized: {
            description: "No valid credential (`code`: `unauthenticated`).",
            content: {
              "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ErrorDocument" } },
            },
          },
          NotFound: {
            description:
              "Unknown to the caller: it does not exist, or belongs to another organization or user (`code`: `not_found`).",
            content: {
              "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ErrorDocument" } },
            },
          },
          Forbidden: {
            description:
              "The caller does not hold the permission the operation needs (`code`: `permission_missing`; an operator needs the permission `operator` on the installation), the change would confer or touch a permission the caller does not hold (`code`: `permission_not_held`), or it touches a field only operators write.",
            content: {
              "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ErrorDocument" } },
            },
          },
          Conflict: {
            description:
              "Conflicts with the current state (`code`: `conflict`, or a specific code such as `managed_externally`, `external_id_taken`, `team_cycle`, `last_owner`).",
            content: {
              "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ErrorDocument" } },
            },
          },
          PreconditionFailed: {
            description: "`If-Match` does not match the current `ETag` (`code`: `precondition_failed`).",
            content: {
              "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ErrorDocument" } },
            },
          },
          PreconditionRequired: {
            description: "`If-Match` is missing (`code`: `precondition_required`).",
            content: {
              "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ErrorDocument" } },
            },
          },
          Unprocessable: {
            description: "Validation failed; `source.pointer` names the field (`code`: `validation_failed`).",
            content: {
              "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ErrorDocument" } },
            },
          },
          TooManyRequests: {
            description: "Rate limit exceeded (`code`: `rate_limited`).",
            headers: {
              "Retry-After": { schema: { type: "integer" } },
              RateLimit: { schema: { type: "string" } },
              "RateLimit-Policy": { schema: { type: "string" } },
            },
            content: {
              "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ErrorDocument" } },
            },
          },
          NoContent: { description: "Done." },
        },
        parameters: {
          PageSize: {
            name: "page[size]",
            in: "query",
            schema: { type: "integer", minimum: 1, maximum: 200, default: 50 },
          },
          PageAfter: {
            name: "page[after]",
            in: "query",
            schema: { type: "string" },
            description: "Cursor from `links.next`.",
          },
          PageBefore: {
            name: "page[before]",
            in: "query",
            schema: { type: "string" },
            description: "Cursor from `links.prev`.",
          },
          IfMatch: {
            name: "If-Match",
            in: "header",
            required: true,
            schema: { type: "string" },
            description: "Strong `ETag` of the resource.",
          },
          IfMatchWhenSent: {
            name: "If-Match",
            in: "header",
            schema: { type: "string" },
            description:
              "Strong `ETag` of the resource. A `DELETE` that ends access does not require it; when sent, a mismatch is 412.",
          },
          IdempotencyKey: {
            name: "Idempotency-Key",
            in: "header",
            schema: { type: "string", maxLength: 255 },
          },
          Id: { name: "id", in: "path", required: true, schema: { $ref: "#/components/schemas/Id" } },
        },
        headers: {
          ETag: { schema: { type: "string" }, description: "Strong entity tag of the resource." },
          CachePublic: {
            description: "Metadata and keys are cacheable; JWKS for at most 10 minutes.",
            schema: { type: "string", examples: ["public, max-age=600"] },
          },
        },
      },
    },
  },
});

/** Answers like an unknown path: this route only carries the components above. */
export default defineHandler(answerNotFound);

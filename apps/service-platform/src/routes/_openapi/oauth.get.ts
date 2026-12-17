import { defineHandler, defineRouteMeta } from "nitro";
import { answerNotFound } from "../../services/answerNotFound.ts";

// The OpenAPI components only the operations of the module `oauth` use
// (see `components.get.ts`); zod twins in `src/modules/identity/schemas/`.
defineRouteMeta({
  openAPI: {
    tags: ["internal"],
    summary: "Carrier of the OpenAPI components of the module oauth; always 404",
    $global: {
      components: {
        schemas: {
          AuthorizationsAttributes: {
            type: "object",
            properties: {
              status: { type: "string", enum: ["pending", "approved", "denied"], readOnly: true },
              clientName: { type: "string", description: "`clientName` of the application.", readOnly: true },
              clientUri: { type: ["string", "null"], format: "uri", readOnly: true },
              logoUri: { type: ["string", "null"], format: "uri", readOnly: true },
              redirectUri: {
                type: "string",
                format: "uri",
                description:
                  "Where the browser goes afterwards; the consent screen shows its host so users can tell look-alike names apart.",
                readOnly: true,
              },
              product: {
                type: ["string", "null"],
                description:
                  "Slug of the product the application wants to act in as the user (`resource`); `null` for sign-in only.",
                readOnly: true,
              },
              productName: { type: ["string", "null"], readOnly: true },
              claims: {
                type: "array",
                description: "Identity claims the application asks for (`openid` for sign-in with Fundus).",
                items: { type: "string", enum: ["openid", "profile", "email"] },
                readOnly: true,
              },
              expiresAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
            },
          },
          Authorizations: {
            type: "object",
            required: ["type", "id", "attributes"],
            properties: {
              type: { const: "authorizations" },
              id: { $ref: "#/components/schemas/Id" },
              attributes: { $ref: "#/components/schemas/AuthorizationsAttributes" },
              links: { type: "object", properties: { self: { type: "string" } } },
              relationships: {
                type: "object",
                properties: {
                  application: {
                    $ref: "#/components/schemas/ToOne",
                    description: "Links to `applications`.",
                  },
                },
              },
            },
          },
          AuthorizationsDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { $ref: "#/components/schemas/Authorizations" },
              included: { type: "array", items: { type: "object" } },
            },
          },
          AuthorizationDecisionsCreateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "attributes"],
                properties: {
                  type: { const: "authorization-decisions" },
                  attributes: {
                    type: "object",
                    required: ["approved"],
                    properties: { approved: { type: "boolean" } },
                  },
                },
              },
            },
          },
          AuthorizedApplicationAccess: {
            type: "object",
            required: ["product", "authorizedAt"],
            properties: {
              product: {
                type: "string",
                description: "Product slug the application may act in as the user.",
                examples: ["mcp-gateway"],
              },
              authorizedAt: { $ref: "#/components/schemas/Timestamp" },
              lastUsedAt: { oneOf: [{ $ref: "#/components/schemas/Timestamp" }, { type: "null" }] },
            },
          },
          AuthorizedApplicationsAttributes: {
            type: "object",
            properties: {
              name: {
                type: "string",
                description: "`clientName` of the application, as shown on the consent screen.",
                readOnly: true,
              },
              clientUri: { type: ["string", "null"], format: "uri", readOnly: true },
              logoUri: { type: ["string", "null"], format: "uri", readOnly: true },
              applicationStatus: {
                type: "string",
                enum: ["active", "blocked"],
                description:
                  "`blocked` when an admin blocked the application for the organization; its access is revoked then.",
                readOnly: true,
              },
              signIn: {
                oneOf: [
                  {
                    type: "object",
                    required: ["claims", "authorizedAt"],
                    properties: {
                      claims: {
                        type: "array",
                        description: "Identity scopes the user agreed to share (`openid` always).",
                        items: { type: "string", enum: ["openid", "profile", "email"] },
                      },
                      authorizedAt: { $ref: "#/components/schemas/Timestamp" },
                      lastUsedAt: { oneOf: [{ $ref: "#/components/schemas/Timestamp" }, { type: "null" }] },
                    },
                  },
                  { type: "null" },
                ],
                description:
                  "Sign-in with Fundus (OIDC): the user agreed that the application may sign them in and receive these claims. Independent of products; `null` if never consented.",
                readOnly: true,
              },
              access: {
                type: "array",
                description:
                  "What the application may do: act as the user in these products. There are no scopes; the user's own permissions apply.",
                items: { $ref: "#/components/schemas/AuthorizedApplicationAccess" },
                readOnly: true,
              },
              authorizedAt: {
                $ref: "#/components/schemas/Timestamp",
                description: "First consent of the user to this client.",
                readOnly: true,
              },
              lastUsedAt: {
                oneOf: [{ $ref: "#/components/schemas/Timestamp" }, { type: "null" }],
                readOnly: true,
              },
            },
          },
          AuthorizedApplications: {
            type: "object",
            required: ["type", "id", "attributes"],
            properties: {
              type: { const: "authorized-applications" },
              id: { $ref: "#/components/schemas/Id" },
              attributes: { $ref: "#/components/schemas/AuthorizedApplicationsAttributes" },
              links: { type: "object", properties: { self: { type: "string" } } },
              relationships: {
                type: "object",
                properties: {
                  user: { $ref: "#/components/schemas/ToOne", description: "Links to `users`." },
                  application: {
                    $ref: "#/components/schemas/ToOne",
                    description: "Links to `applications`.",
                  },
                  products: { $ref: "#/components/schemas/ToMany", description: "Links to `products`." },
                },
              },
            },
          },
          AuthorizedApplicationsDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { $ref: "#/components/schemas/AuthorizedApplications" },
              included: { type: "array", items: { type: "object" } },
            },
          },
          AuthorizedApplicationsListDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { type: "array", items: { $ref: "#/components/schemas/AuthorizedApplications" } },
              included: { type: "array", items: { type: "object" } },
              links: { $ref: "#/components/schemas/ListLinks" },
              meta: { $ref: "#/components/schemas/ListMeta" },
            },
          },
          ApplicationsAttributes: {
            type: "object",
            properties: {
              clientName: { type: "string", readOnly: true },
              clientUri: { type: ["string", "null"], format: "uri", readOnly: true },
              logoUri: { type: ["string", "null"], format: "uri", readOnly: true },
              redirectUris: { type: "array", items: { type: "string", format: "uri" }, readOnly: true },
              softwareId: { type: ["string", "null"], readOnly: true },
              status: { type: "string", enum: ["active", "blocked"] },
              registeredAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
              lastUsedAt: {
                oneOf: [{ $ref: "#/components/schemas/Timestamp" }, { type: "null" }],
                readOnly: true,
              },
            },
          },
          Applications: {
            type: "object",
            required: ["type", "id", "attributes"],
            properties: {
              type: { const: "applications" },
              id: { $ref: "#/components/schemas/Id" },
              attributes: { $ref: "#/components/schemas/ApplicationsAttributes" },
              links: { type: "object", properties: { self: { type: "string" } } },
            },
          },
          ApplicationsDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { $ref: "#/components/schemas/Applications" },
              included: { type: "array", items: { type: "object" } },
            },
          },
          ApplicationsListDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { type: "array", items: { $ref: "#/components/schemas/Applications" } },
              included: { type: "array", items: { type: "object" } },
              links: { $ref: "#/components/schemas/ListLinks" },
              meta: { $ref: "#/components/schemas/ListMeta" },
            },
          },
          ApplicationsUpdateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "id", "attributes"],
                properties: {
                  type: { const: "applications" },
                  id: { $ref: "#/components/schemas/Id" },
                  attributes: {
                    type: "object",
                    properties: { status: { type: "string", enum: ["active", "blocked"] } },
                  },
                },
              },
            },
          },
          OAuthError: {
            type: "object",
            required: ["error"],
            properties: {
              error: {
                type: "string",
                enum: [
                  "invalid_request",
                  "invalid_client",
                  "invalid_grant",
                  "unauthorized_client",
                  "unsupported_grant_type",
                  "unsupported_token_type",
                  "invalid_scope",
                  "invalid_target",
                  "invalid_redirect_uri",
                  "invalid_client_metadata",
                  "invalid_token",
                  "rate_limited",
                ],
              },
              error_description: {
                type: "string",
                description: "Human-readable, English; not for display to end users.",
              },
            },
          },
          AuthorizationCodeRequest: {
            type: "object",
            required: ["grant_type", "code", "redirect_uri", "code_verifier"],
            properties: {
              grant_type: { const: "authorization_code" },
              code: { type: "string" },
              redirect_uri: { type: "string", format: "uri" },
              code_verifier: { type: "string", minLength: 43, maxLength: 128 },
              client_id: {
                type: "string",
                description: "Public clients, and optional next to `client_assertion`.",
              },
              client_assertion_type: {
                type: "string",
                description:
                  "`urn:ietf:params:oauth:client-assertion-type:jwt-bearer`, with `client_assertion`.",
              },
              client_assertion: {
                type: "string",
                description: "The signed assertion of a client with `private_key_jwt` (RFC 7523).",
              },
              resource: {
                type: "string",
                format: "uri",
                description: "Optional; must equal the `resource` of the authorization.",
              },
            },
          },
          RefreshTokenRequest: {
            type: "object",
            required: ["grant_type", "refresh_token"],
            properties: {
              grant_type: { const: "refresh_token" },
              refresh_token: { type: "string" },
              client_id: {
                type: "string",
                description: "Public clients, and optional next to `client_assertion`.",
              },
              client_assertion_type: {
                type: "string",
                description:
                  "`urn:ietf:params:oauth:client-assertion-type:jwt-bearer`, with `client_assertion`.",
              },
              client_assertion: {
                type: "string",
                description: "The signed assertion of a client with `private_key_jwt` (RFC 7523).",
              },
              resource: {
                type: "string",
                format: "uri",
                description: "Optional; must equal the `resource` of the grant.",
              },
            },
          },
          ClientCredentialsRequest: {
            type: "object",
            description:
              "A service's JWT for itself and one tenant (policy § 9.7 (3)). The service\nauthenticates as its own service account: `client_id` is its slug, and it\nsends the secret referenced in `fundus.config.yaml` as HTTP Basic or a\nsigned assertion with the keys configured for it.\n\n**The tenant is named in `resource`** as\n`urn:fundus:tenant:<tenantId>` (RFC 8707: the token is meant for the\ntenant). Services know the `tenantId` from the JWT and events, not the\ntenant host, so the URN is accepted on every host, including the operator\naddress and the internal service address. On a tenant host, `resource` may be\nomitted and defaults to that tenant; naming another tenant there is\n`invalid_target`.\n\n**The receiver is named in `audience`**: `platform` (the default) or another\nservice of the installation that the tenant has enabled. A service whose\nproduct the tenant disabled still gets a JWT for `platform`, so that it can\ndelete its data.\n\nServices cache one JWT per tenant and receiver until shortly before `exp`.\n\n**A service account of a tenant** signs in the same way, with `client_id` its id (UUID), the client secret it created as HTTP Basic or a signed assertion with a public key it registered, at the tenant host or with `resource` naming its tenant. It gets an opaque access token (`fcat_…`) instead of a JWT, without a refresh token, for `audience` `platform` or one product the tenant enabled. The token only works for that receiver.\n",
            required: ["grant_type"],
            properties: {
              grant_type: { const: "client_credentials" },
              resource: {
                type: "string",
                pattern: "^urn:fundus:tenant:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$",
                examples: ["urn:fundus:tenant:019a2f64-7c1e-7b3a-9f2d-5c8e1a4b6d70"],
              },
              audience: {
                type: "string",
                description: "The slug of the receiver; `platform` when left out.",
                examples: ["platform"],
              },
              client_id: {
                type: "string",
                description: "Optional next to `client_assertion`.",
                examples: ["mcp-gateway"],
              },
              client_assertion_type: {
                type: "string",
                description:
                  "`urn:ietf:params:oauth:client-assertion-type:jwt-bearer`, with `client_assertion`.",
              },
              client_assertion: {
                type: "string",
                description: "The signed assertion of a client with `private_key_jwt` (RFC 7523).",
              },
            },
          },
          TokenExchangeRequest: {
            type: "object",
            description:
              "A service's JWT for another service, made from the JWT it received (RFC 8693, policy § 9.7 (1)). The service authenticates as its own service account, like for `client_credentials`; the `subject_token` is the JWT whose `aud` is that service. The new JWT keeps `sub` and `tenantId`, names the calling service in `act` and the requested receiver in `aud`.\n\n`service-gateway` exchanges the session ID or opaque access token of a client instead (policy § 9.2 (6), § 9.5 (2)): it sends `client_id` `service-gateway` and authenticates with the client certificate of its mutual TLS connection alone (`tls_client_auth`, RFC 8705). The JWT has the client's principal as `sub`, the tenant of the host and the requested receiver as `aud`, and no `act`. Only the gateway may present a session ID or an opaque token.",
            required: ["grant_type", "subject_token", "subject_token_type", "audience"],
            properties: {
              grant_type: { const: "urn:ietf:params:oauth:grant-type:token-exchange" },
              subject_token: {
                type: "string",
                description:
                  "The JWT the calling service received for a request; for the gateway, the session ID or opaque access token of the client.",
              },
              subject_token_type: {
                enum: [
                  "urn:ietf:params:oauth:token-type:access_token",
                  "urn:ietf:params:oauth:token-type:jwt",
                  "urn:fundus:params:oauth:token-type:session_id",
                ],
                description: "`urn:fundus:params:oauth:token-type:session_id` only from the gateway.",
              },
              audience: {
                type: "string",
                description: "The slug of the receiver: `platform` or another service of the installation.",
                examples: ["platform"],
              },
              requested_token_type: {
                const: "urn:ietf:params:oauth:token-type:access_token",
                description: "Only this type is issued.",
              },
              client_id: {
                type: "string",
                description: "Optional next to `client_assertion`; `service-gateway` for the gateway.",
                examples: ["mcp-gateway"],
              },
              client_assertion_type: {
                type: "string",
                description:
                  "`urn:ietf:params:oauth:client-assertion-type:jwt-bearer`, with `client_assertion`.",
              },
              client_assertion: {
                type: "string",
                description: "The signed assertion of a service with `private_key_jwt` (RFC 7523).",
              },
            },
          },
          JwtBearerRequest: {
            type: "object",
            description:
              "A service's JWT for a user outside a request (RFC 7523 §2.1, policy § 9.7 (2)). The service authenticates as its own service account with `private_key_jwt` only (with its secret it is `unauthorized_client`) and presents an assertion it signed with the same keys. The platform issues the JWT only while SpiceDB holds the user's delegation to the service (`POST /auth/delegations`) that names the receiver; otherwise `invalid_grant`. The new JWT has the user as `sub`, the calling service in `act` and as `client_id`, and the receiver as `aud`.\n\n**The assertion** is a JWT signed with a key configured for the service: `iss` its slug, `sub` the id of the user, `tenantId` the user's tenant (on a tenant host it may be left out and must otherwise match), `aud` the issuer of the host or the URL of this endpoint, `exp` at most five minutes away, and a `jti` that is used once.\n",
            required: ["grant_type", "assertion", "audience"],
            properties: {
              grant_type: { const: "urn:ietf:params:oauth:grant-type:jwt-bearer" },
              assertion: {
                type: "string",
                description:
                  "The JWT the calling service signed: `iss` its slug, `sub` the id of the user, `tenantId`, `aud`, `exp` and `jti`.",
              },
              audience: {
                type: "string",
                description: "The slug of the receiver: `platform` or another service of the installation.",
                examples: ["platform"],
              },
              client_id: {
                type: "string",
                description: "Optional next to `client_assertion`.",
                examples: ["notes"],
              },
              client_assertion_type: {
                type: "string",
                description:
                  "`urn:ietf:params:oauth:client-assertion-type:jwt-bearer`, with `client_assertion`.",
              },
              client_assertion: {
                type: "string",
                description: "The signed assertion of the service with `private_key_jwt` (RFC 7523).",
              },
            },
          },
          UserTokenResponse: {
            type: "object",
            description: "Response to `authorization_code` and `refresh_token`.",
            required: ["access_token", "token_type", "expires_in", "refresh_token"],
            properties: {
              access_token: {
                type: "string",
                description:
                  "Opaque, stored hashed. With `resource`, bound to that product: the proxy exchanges it for the product JWT with the client in `act`. Without `resource`, valid only at `/auth/oauth/userinfo`.",
              },
              token_type: { const: "Bearer" },
              expires_in: { type: "integer", description: "Seconds; one hour.", examples: [3600] },
              refresh_token: {
                type: "string",
                description:
                  "Opaque, single use, rotated on every refresh. Expires after 30 days without use and with the consent.",
              },
              id_token: {
                type: "string",
                description:
                  "Only when `scope` contains `openid`; see `IdTokenClaims`. Refreshing re-issues it with the current claims.",
              },
              scope: {
                type: "string",
                description: "Granted identity scopes, space-separated; absent without `openid`.",
                examples: ["openid email profile"],
              },
            },
          },
          ProductCredentialResponse: {
            type: "object",
            description:
              "Response to `client_credentials`, `token-exchange` and `jwt-bearer`; no refresh token.",
            required: ["access_token", "token_type", "expires_in"],
            properties: {
              access_token: {
                type: "string",
                description:
                  "A JWT with `ProductCredentialClaims`, signed with a key of `/auth/oauth/jwks`. A service sends it as `Authorization: Bearer` to the receiver in its `aud`; to this API it sends the one with `aud: platform` (security scheme `productJwt`). A service account of a tenant gets an opaque `fcat_…` token instead (security scheme `bearerToken`).",
              },
              issued_token_type: {
                const: "urn:ietf:params:oauth:token-type:access_token",
                description: "Only a token exchange names it (RFC 8693 §2.2.1).",
              },
              token_type: { const: "Bearer" },
              expires_in: {
                type: "integer",
                description:
                  "Seconds; at most 60 for the JWT of a service, the installation's access token lifetime for a service account.",
                examples: [60],
              },
            },
          },
          ProductCredentialClaims: {
            type: "object",
            description:
              "Payload of the JWT of a service (`client_credentials`, `token-exchange` or `jwt-bearer`). Header: `alg: RS256`,\n`typ: at+jwt` (RFC 9068), `kid`. It carries no scopes, roles or permissions;\nwhat the principal in `sub` may do is evaluated in SpiceDB. After a token\nexchange or a jwt-bearer grant `sub` is the principal the service acts for, and `act.sub` the service.\n",
            required: ["iss", "aud", "sub", "tenantId", "client_id", "jti", "iat", "exp"],
            properties: {
              iss: {
                type: "string",
                description:
                  "The tenant issuer `https://<tenant-host>/`, also when requested on the operator address.",
                examples: ["https://acme.example.com/"],
              },
              aud: { type: "string", description: "The slug of the receiver.", examples: ["platform"] },
              sub: {
                type: "string",
                description:
                  "The slug of the service for `client_credentials`; the principal the service acts for after a token exchange.",
                examples: ["mcp-gateway"],
              },
              act: {
                type: "object",
                description: "After a token exchange: the calling service (RFC 8693).",
                required: ["sub"],
                properties: { sub: { type: "string", examples: ["mcp-gateway"] } },
              },
              tenantId: { type: "string", examples: ["019a2f64-7c1e-7b3a-9f2d-5c8e1a4b6d70"] },
              client_id: {
                type: "string",
                description: "The slug of the calling service (RFC 9068).",
                examples: ["mcp-gateway"],
              },
              jti: { type: "string" },
              iat: { type: "integer" },
              exp: { type: "integer", description: "`iat` + 60." },
            },
            examples: [
              {
                iss: "https://acme.example.com/",
                aud: "platform",
                sub: "mcp-gateway",
                tenantId: "019a2f64-7c1e-7b3a-9f2d-5c8e1a4b6d70",
                client_id: "mcp-gateway",
                jti: "019a2f64-7c1e-7b3a-9f2d-5c8e1a4b6d74",
                iat: 1796112000,
                exp: 1796112060,
              },
            ],
          },
          IdTokenClaims: {
            type: "object",
            description:
              "Payload of an ID token (OIDC Core §2). Header: `alg: RS256`, `kid`.\nIndependent of products: the same claims with or without `resource`.\n`sub` is the user id, stable within the organization; together with\n`tenantId` (or `iss`) it identifies a person across applications.\nValid for five minutes; applications start their own session.\n",
            required: ["iss", "sub", "aud", "exp", "iat", "auth_time", "tenantId"],
            properties: {
              iss: { type: "string", examples: ["https://acme.example.com/"] },
              sub: { type: "string", examples: ["019a2f64-7c1e-7b3a-9f2d-5c8e1a4b6d72"] },
              aud: { type: "string", description: "The `client_id` of the application." },
              azp: { type: "string" },
              exp: { type: "integer" },
              iat: { type: "integer" },
              auth_time: { type: "integer" },
              nonce: { type: "string" },
              amr: {
                type: "array",
                description:
                  "`otp` (email code), `mfa` and `otp` together after an authenticator code, `fed` for sign-ins through a login connector (RFC 8176).",
                items: { type: "string", enum: ["otp", "mfa", "fed"] },
              },
              tenantId: { type: "string" },
              email: { type: "string", format: "email", description: "`email` scope." },
              email_verified: {
                type: "boolean",
                description:
                  "`email` scope; always true, since every sign-in proves the address or comes from the identity provider.",
              },
              name: { type: "string", description: "`profile` scope: the display name." },
              locale: { type: "string", enum: ["en", "de"], description: "`profile` scope." },
            },
          },
          UserinfoClaims: {
            type: "object",
            required: ["sub", "tenantId"],
            properties: {
              sub: { type: "string" },
              tenantId: { type: "string" },
              email: { type: "string", format: "email" },
              email_verified: { type: "boolean" },
              name: { type: "string" },
              locale: { type: "string", enum: ["en", "de"] },
            },
          },
          ClientJwks: {
            type: "object",
            description:
              "The public keys of a client that authenticates with `private_key_jwt`: RSA or EC keys without private parts.",
            required: ["keys"],
            properties: {
              keys: {
                type: "array",
                minItems: 1,
                maxItems: 10,
                items: {
                  type: "object",
                  required: ["kty"],
                  properties: { kty: { type: "string", enum: ["RSA", "EC"] }, kid: { type: "string" } },
                  additionalProperties: true,
                },
              },
            },
          },
          ClientRegistrationRequest: {
            type: "object",
            required: ["redirect_uris", "client_name"],
            properties: {
              redirect_uris: {
                type: "array",
                minItems: 1,
                maxItems: 10,
                items: { type: "string", format: "uri" },
              },
              client_name: { type: "string", minLength: 1, maxLength: 120 },
              client_uri: { type: "string", format: "uri" },
              logo_uri: { type: "string", format: "uri", description: "`https` only." },
              grant_types: {
                type: "array",
                items: { type: "string", enum: ["authorization_code", "refresh_token"] },
                default: ["authorization_code", "refresh_token"],
              },
              response_types: { type: "array", items: { const: "code" }, default: ["code"] },
              token_endpoint_auth_method: {
                type: "string",
                enum: ["none", "client_secret_basic", "private_key_jwt"],
                default: "none",
              },
              jwks: {
                $ref: "#/components/schemas/ClientJwks",
                description: "Only with `private_key_jwt`, and not next to `jwks_uri`.",
              },
              jwks_uri: {
                type: "string",
                format: "uri",
                maxLength: 2000,
                description: "Only with `private_key_jwt`, and not next to `jwks`.",
              },
              scope: {
                type: "string",
                description: "Only `openid`, `profile`, `email`, `offline_access`; informational.",
              },
              software_id: { type: "string", maxLength: 255 },
              software_version: { type: "string", maxLength: 64 },
            },
          },
          ClientRegistrationResponse: {
            allOf: [
              { $ref: "#/components/schemas/ClientRegistrationRequest" },
              {
                type: "object",
                required: ["client_id", "client_id_issued_at"],
                properties: {
                  client_id: {
                    type: "string",
                    description: "The id of the `applications` resource in `/organization/applications`.",
                    examples: ["019a2f64-7c1e-7b3a-9f2d-5c8e1a4b6d73"],
                  },
                  client_id_issued_at: { type: "integer" },
                  client_secret: {
                    type: "string",
                    description: "Confidential clients only; shown exactly once.",
                  },
                  client_secret_expires_at: {
                    const: 0,
                    description: "Confidential clients only; secrets do not expire.",
                  },
                },
              },
            ],
          },
          OpenIdConfiguration: {
            allOf: [
              { $ref: "#/components/schemas/AuthorizationServerMetadata" },
              {
                type: "object",
                required: [
                  "userinfo_endpoint",
                  "subject_types_supported",
                  "id_token_signing_alg_values_supported",
                ],
                properties: {
                  subject_types_supported: { type: "array", items: { const: "public" } },
                  id_token_signing_alg_values_supported: { type: "array", items: { const: "RS256" } },
                  claims_supported: { type: "array", items: { type: "string" } },
                  prompt_values_supported: { type: "array", items: { type: "string" } },
                },
              },
            ],
          },
          ProtectedResourceMetadata: {
            type: "object",
            required: ["resource", "authorization_servers"],
            properties: {
              resource: { type: "string", examples: ["https://acme.example.com/api/mcp-gateway/mcp/sales"] },
              authorization_servers: {
                type: "array",
                items: { type: "string" },
                description: "The tenant issuer.",
                examples: [["https://acme.example.com/"]],
              },
              bearer_methods_supported: { type: "array", items: { const: "header" } },
              resource_name: { type: "string", description: "The product's name from its manifest." },
              resource_documentation: { type: "string" },
            },
          },
        },
        responses: {
          OAuthTooManyRequests: {
            description: "Rate limit exceeded.",
            headers: { "Retry-After": { schema: { type: "integer" } } },
            content: { "application/json": { schema: { $ref: "#/components/schemas/OAuthError" } } },
          },
        },
        headers: { NoStore: { schema: { const: "no-store" } } },
      },
    },
  },
});

/** Answers like an unknown path: this route only carries the components above. */
export default defineHandler(answerNotFound);

import { defineHandler, defineRouteMeta } from "nitro";
import { answerNotFound } from "../../http/answerNotFound.ts";

// The OpenAPI components only the operations of the module `identity` use
// (see `components.get.ts`); zod twins in `src/modules/identity/schemas/`.
defineRouteMeta({
  openAPI: {
    tags: ["internal"],
    summary: "Carrier of the OpenAPI components of the module identity; always 404",
    $global: {
      components: {
        schemas: {
          RecoveryCodesMeta: {
            type: "object",
            required: ["recoveryCodes"],
            properties: {
              recoveryCodes: {
                type: "array",
                items: { type: "string" },
                minItems: 10,
                maxItems: 10,
                description:
                  "Single-use recovery codes of one authenticator app, shown exactly once. Generating new ones invalidates the old codes of that app. At sign-in, a recovery code of any of the user's apps is accepted.",
              },
            },
          },
          PersonalAccessTokensAttributes: {
            type: "object",
            properties: {
              name: { type: "string", minLength: 1, maxLength: 120 },
              expiresAt: {
                oneOf: [{ $ref: "#/components/schemas/Timestamp" }, { type: "null" }],
                description: "Optional; no expiry when null.",
              },
              lastUsedAt: {
                oneOf: [{ $ref: "#/components/schemas/Timestamp" }, { type: "null" }],
                readOnly: true,
              },
              createdAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
            },
          },
          PersonalAccessTokens: {
            type: "object",
            required: ["type", "id", "attributes"],
            properties: {
              type: { const: "personal-access-tokens" },
              id: { $ref: "#/components/schemas/Id" },
              attributes: { $ref: "#/components/schemas/PersonalAccessTokensAttributes" },
              links: { type: "object", properties: { self: { type: "string" } } },
            },
          },
          PersonalAccessTokensDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { $ref: "#/components/schemas/PersonalAccessTokens" },
              included: { type: "array", items: { type: "object" } },
            },
          },
          PersonalAccessTokensListDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { type: "array", items: { $ref: "#/components/schemas/PersonalAccessTokens" } },
              included: { type: "array", items: { type: "object" } },
              links: { $ref: "#/components/schemas/ListLinks" },
              meta: { $ref: "#/components/schemas/ListMeta" },
            },
          },
          PersonalAccessTokensCreateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "attributes"],
                properties: {
                  type: { const: "personal-access-tokens" },
                  attributes: {
                    type: "object",
                    properties: {
                      name: { type: "string", minLength: 1, maxLength: 120 },
                      expiresAt: {
                        oneOf: [{ $ref: "#/components/schemas/Timestamp" }, { type: "null" }],
                        description: "Optional; no expiry when null.",
                      },
                    },
                    required: ["name"],
                  },
                },
              },
            },
          },
          MfaFactorsAttributes: {
            type: "object",
            properties: {
              kind: {
                type: "string",
                enum: ["totp"],
                description: "Authenticator app (TOTP, RFC 6238). The only kind in v1.",
              },
              name: { type: "string", minLength: 1, maxLength: 120, examples: ["Work phone"] },
              status: {
                type: "string",
                enum: ["pending", "active"],
                description: "`pending` until the first code is verified.",
                readOnly: true,
              },
              lastUsedAt: {
                oneOf: [{ $ref: "#/components/schemas/Timestamp" }, { type: "null" }],
                readOnly: true,
              },
              createdAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
            },
          },
          MfaFactors: {
            type: "object",
            required: ["type", "id", "attributes"],
            properties: {
              type: { const: "mfa-factors" },
              id: { $ref: "#/components/schemas/Id" },
              attributes: { $ref: "#/components/schemas/MfaFactorsAttributes" },
              links: { type: "object", properties: { self: { type: "string" } } },
            },
          },
          MfaFactorsDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { $ref: "#/components/schemas/MfaFactors" },
              included: { type: "array", items: { type: "object" } },
            },
          },
          MfaFactorsListDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { type: "array", items: { $ref: "#/components/schemas/MfaFactors" } },
              included: { type: "array", items: { type: "object" } },
              links: { $ref: "#/components/schemas/ListLinks" },
              meta: { $ref: "#/components/schemas/ListMeta" },
            },
          },
          MfaFactorsCreateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "attributes"],
                properties: {
                  type: { const: "mfa-factors" },
                  attributes: {
                    type: "object",
                    properties: {
                      kind: {
                        type: "string",
                        enum: ["totp"],
                        description: "Authenticator app (TOTP, RFC 6238). The only kind in v1.",
                      },
                      name: { type: "string", minLength: 1, maxLength: 120, examples: ["Work phone"] },
                    },
                    required: ["kind", "name"],
                  },
                },
              },
            },
          },
          RecoveryCodeSetsAttributes: {
            type: "object",
            properties: {
              remaining: { type: "integer", minimum: 0, maximum: 10, readOnly: true },
              createdAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
            },
          },
          RecoveryCodeSets: {
            type: "object",
            required: ["type", "id", "attributes"],
            properties: {
              type: { const: "recovery-code-sets" },
              id: { $ref: "#/components/schemas/Id" },
              attributes: { $ref: "#/components/schemas/RecoveryCodeSetsAttributes" },
              links: { type: "object", properties: { self: { type: "string" } } },
              relationships: {
                type: "object",
                properties: {
                  mfaFactor: { $ref: "#/components/schemas/ToOne", description: "Links to `mfa-factors`." },
                },
              },
            },
          },
          RecoveryCodeSetsDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { $ref: "#/components/schemas/RecoveryCodeSets" },
              included: { type: "array", items: { type: "object" } },
            },
          },
          RecoveryCodeSetsListDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { type: "array", items: { $ref: "#/components/schemas/RecoveryCodeSets" } },
              included: { type: "array", items: { type: "object" } },
              links: { $ref: "#/components/schemas/ListLinks" },
              meta: { $ref: "#/components/schemas/ListMeta" },
            },
          },
          SignInsAttributes: {
            type: "object",
            properties: {
              email: { type: "string", format: "email" },
              principalType: {
                type: "string",
                enum: ["user", "operator"],
                default: "user",
                description:
                  "`operator` signs in an operator: only on the operator address and only for addresses in `platform.operators`; MFA is always required.",
              },
              status: {
                type: "string",
                enum: [
                  "code_sent",
                  "mfa_required",
                  "mfa_enrollment_required",
                  "completed",
                  "failed",
                  "expired",
                ],
                description:
                  "`code_sent` → (`mfa_required` | `mfa_enrollment_required`) → `completed`. Too many wrong codes end in `failed`.",
                readOnly: true,
              },
              attemptsRemaining: { type: "integer", minimum: 0, readOnly: true },
              resendAvailableAt: {
                oneOf: [{ $ref: "#/components/schemas/Timestamp" }, { type: "null" }],
                description:
                  "When `resend-code` may be called next; `null` once no resend is left or the code is verified.",
                readOnly: true,
              },
              expiresAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
            },
          },
          SignIns: {
            type: "object",
            required: ["type", "id", "attributes"],
            properties: {
              type: { const: "sign-ins" },
              id: { $ref: "#/components/schemas/Id" },
              attributes: { $ref: "#/components/schemas/SignInsAttributes" },
              links: { type: "object", properties: { self: { type: "string" } } },
              relationships: {
                type: "object",
                properties: {
                  session: { $ref: "#/components/schemas/ToOne", description: "Links to `sessions`." },
                },
              },
            },
          },
          SignInsDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { $ref: "#/components/schemas/SignIns" },
              included: { type: "array", items: { type: "object" } },
            },
          },
          SignInsListDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { type: "array", items: { $ref: "#/components/schemas/SignIns" } },
              included: { type: "array", items: { type: "object" } },
              links: { $ref: "#/components/schemas/ListLinks" },
              meta: { $ref: "#/components/schemas/ListMeta" },
            },
          },
          SignInsCreateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "attributes"],
                properties: {
                  type: { const: "sign-ins" },
                  attributes: {
                    type: "object",
                    properties: {
                      email: { type: "string", format: "email" },
                      principalType: {
                        type: "string",
                        enum: ["user", "operator"],
                        default: "user",
                        description:
                          "`operator` signs in an operator: only on the operator address and only for addresses in `platform.operators`; MFA is always required.",
                      },
                    },
                    required: ["email"],
                  },
                },
              },
            },
          },
          SignInsUpdateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "id", "attributes"],
                properties: {
                  type: { const: "sign-ins" },
                  id: { $ref: "#/components/schemas/Id" },
                  attributes: { type: "object", properties: { email: { type: "string", format: "email" } } },
                },
              },
            },
          },
          SessionsAttributes: {
            type: "object",
            properties: {
              principalType: { type: "string", enum: ["user", "operator"], readOnly: true },
              email: { type: "string", format: "email", readOnly: true },
              method: {
                type: "string",
                enum: ["email_code", "sso"],
                description: "`sso` sessions come from a login connector (Fundus Cloud).",
                readOnly: true,
              },
              mfa: {
                type: "boolean",
                description: "An authenticator or recovery code was verified.",
                readOnly: true,
              },
              breakGlass: { type: "boolean", readOnly: true },
              current: { type: "boolean", description: "The session of this request.", readOnly: true },
              authenticatedAt: {
                $ref: "#/components/schemas/Timestamp",
                description:
                  "Last time the user proved a factor in this session: the sign-in, or `POST /auth/sessions/current/reauthenticate`. Sensitive MFA changes need it at most 10 minutes old.",
                readOnly: true,
              },
              lastActiveAt: {
                $ref: "#/components/schemas/Timestamp",
                description: "Updated at most once a minute.",
                readOnly: true,
              },
              userAgent: {
                type: ["string", "null"],
                description: "User agent of the browser that signed in.",
                readOnly: true,
              },
              ipAddress: {
                type: ["string", "null"],
                description: "Address of the last request, shortened to /24 (IPv4) or /48 (IPv6).",
                readOnly: true,
              },
              createdAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
              expiresAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
            },
          },
          Sessions: {
            type: "object",
            required: ["type", "id", "attributes"],
            properties: {
              type: { const: "sessions" },
              id: { $ref: "#/components/schemas/Id" },
              attributes: { $ref: "#/components/schemas/SessionsAttributes" },
              links: { type: "object", properties: { self: { type: "string" } } },
              relationships: {
                type: "object",
                properties: {
                  user: { $ref: "#/components/schemas/ToOne", description: "Links to `users`." },
                },
              },
            },
          },
          SessionsDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { $ref: "#/components/schemas/Sessions" },
              included: { type: "array", items: { type: "object" } },
            },
          },
          SessionsListDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { type: "array", items: { $ref: "#/components/schemas/Sessions" } },
              included: { type: "array", items: { type: "object" } },
              links: { $ref: "#/components/schemas/ListLinks" },
              meta: { $ref: "#/components/schemas/ListMeta" },
            },
          },
          ApiTokensAttributes: {
            type: "object",
            properties: {
              name: { type: "string", minLength: 1, maxLength: 120 },
              expiresAt: {
                oneOf: [{ $ref: "#/components/schemas/Timestamp" }, { type: "null" }],
                description: "Optional; no expiry when null.",
              },
              lastUsedAt: {
                oneOf: [{ $ref: "#/components/schemas/Timestamp" }, { type: "null" }],
                readOnly: true,
              },
              createdAt: { $ref: "#/components/schemas/Timestamp", readOnly: true },
            },
          },
          ApiTokens: {
            type: "object",
            required: ["type", "id", "attributes"],
            properties: {
              type: { const: "api-tokens" },
              id: { $ref: "#/components/schemas/Id" },
              attributes: { $ref: "#/components/schemas/ApiTokensAttributes" },
              links: { type: "object", properties: { self: { type: "string" } } },
              relationships: {
                type: "object",
                properties: {
                  serviceAccount: {
                    $ref: "#/components/schemas/ToOne",
                    description: "Links to `service-accounts`.",
                  },
                },
              },
            },
          },
          ApiTokensDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { $ref: "#/components/schemas/ApiTokens" },
              included: { type: "array", items: { type: "object" } },
            },
          },
          ApiTokensListDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: { type: "array", items: { $ref: "#/components/schemas/ApiTokens" } },
              included: { type: "array", items: { type: "object" } },
              links: { $ref: "#/components/schemas/ListLinks" },
              meta: { $ref: "#/components/schemas/ListMeta" },
            },
          },
          ApiTokensCreateDocument: {
            type: "object",
            required: ["data"],
            properties: {
              data: {
                type: "object",
                required: ["type", "attributes"],
                properties: {
                  type: { const: "api-tokens" },
                  attributes: {
                    type: "object",
                    properties: {
                      name: { type: "string", minLength: 1, maxLength: 120 },
                      expiresAt: {
                        oneOf: [{ $ref: "#/components/schemas/Timestamp" }, { type: "null" }],
                        description: "Optional; no expiry when null.",
                      },
                    },
                    required: ["name"],
                  },
                },
              },
            },
          },
          Jwks: {
            type: "object",
            required: ["keys"],
            properties: {
              keys: {
                type: "array",
                items: {
                  type: "object",
                  required: ["kty", "kid", "use", "alg", "n", "e"],
                  properties: {
                    kty: { const: "RSA" },
                    kid: { type: "string" },
                    use: { const: "sig" },
                    alg: { const: "RS256" },
                    n: { type: "string" },
                    e: { type: "string" },
                  },
                },
              },
            },
          },
        },
        responses: {
          ReauthenticationRequired: {
            description:
              "The session must be confirmed with a factor first (`code`: `reauthentication_required`): `POST /auth/sessions/current/reauthenticate`, or a sign-in within the last 10 minutes.",
            content: {
              "application/vnd.api+json": { schema: { $ref: "#/components/schemas/ErrorDocument" } },
            },
          },
        },
        examples: {
          AuthorizationServerMetadata: {
            value: {
              issuer: "https://acme.example.com/",
              authorization_endpoint: "https://acme.example.com/api/platform/v1/auth/oauth/authorize",
              token_endpoint: "https://acme.example.com/api/platform/v1/auth/oauth/token",
              jwks_uri: "https://acme.example.com/api/platform/v1/auth/oauth/jwks",
              registration_endpoint: "https://acme.example.com/api/platform/v1/auth/oauth/register",
              revocation_endpoint: "https://acme.example.com/api/platform/v1/auth/oauth/revoke",
              userinfo_endpoint: "https://acme.example.com/api/platform/v1/auth/oauth/userinfo",
              scopes_supported: ["openid", "profile", "email", "offline_access"],
              response_types_supported: ["code"],
              response_modes_supported: ["query"],
              grant_types_supported: [
                "authorization_code",
                "refresh_token",
                "client_credentials",
                "urn:ietf:params:oauth:grant-type:token-exchange",
              ],
              code_challenge_methods_supported: ["S256"],
              token_endpoint_auth_methods_supported: ["none", "client_secret_basic", "private_key_jwt"],
              token_endpoint_auth_signing_alg_values_supported: ["ES256", "PS256", "RS256"],
              revocation_endpoint_auth_methods_supported: ["none", "client_secret_basic", "private_key_jwt"],
              revocation_endpoint_auth_signing_alg_values_supported: ["ES256", "PS256", "RS256"],
              authorization_response_iss_parameter_supported: true,
            },
          },
        },
      },
    },
  },
});

/** Answers like an unknown path: this route only carries the components above. */
export default defineHandler(answerNotFound);

# 0015: Stored secrets and secret references

- Status: accepted
- Date: 2026-12-01
- Amended by: [the Vault provider](#amendment-the-vault-provider) (2026-12-02), [OAuth per person](#amendment-oauth-per-person) (2026-12-02), [the Azure Key Vault provider](#amendment-the-azure-key-vault-provider) (2026-12-02)
- Builds on: [G-0011](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0011-reference-architecture.md) §3.3 (secrets by reference)

## Context

Several deployables store secrets: `service-platform` keeps authenticator
secrets, webhook signing secrets and private signing keys. Products will
store more, such as the refresh tokens of people's connections in the MCP
Gateway. Until now `service-platform` encrypted them with app-local
AES-256-GCM helpers. Those helpers had one key per setting, no key id, no
rotation and no binding to the row. Secrets held in a customer's vault must
never be copied into configuration or records. They are referenced and
resolved at runtime.

## Decision

`@funduslabs/secrets` is the one way a deployable encrypts stored secrets
and refers to external ones.

1. **Key ring.** Each encrypted setting is a key ring in `fundus.config.yaml`:
   `active` (a key id) and `keys` (id → base64 of 32 bytes, each a
   `${env:…}` or `${file:…}` reference). The active key encrypts. Every key
   in the ring decrypts. The same key bytes under two ids are refused.
2. **Format.** `v1.<keyId>.<iv>.<tag>.<ciphertext>`, base64url, AES-256-GCM
   with a random 96-bit IV. The authenticated data is the version, the key
   id and the caller's associated data, canonically encoded.
3. **Associated data is required.** Every ciphertext is bound at least to
   its tenant and row (`{ tenantId, record, id }`). It is not stored. A
   ciphertext moved to another tenant or row does not decrypt. Records that
   belong to the installation rather than a tenant (`signing_key`) bind
   `{ record, id }` only.
4. **Rotation without downtime.** Add the new key everywhere, then make it
   active, then re-encrypt rows with `reEncryptSecret`. Remove the old key
   once no ciphertext names it.
5. **References.** External secrets are written `vault://<mount>/<path>#<field>`
   or `azkv://<vault>/<secret>[/<version>]`, with a strict grammar. A
   `SecretProvider` per scheme resolves them with the tenant as context
   (`resolve(reference, { tenantId })`). The result carries the value,
   version, expiry and lease. Providers are separate modules.
6. **Logs.** `redactSecrets` removes fields with secret names and known
   secret values before logging.

## Consequences

- The `platform.*.encryptionKey` settings of `service-platform` became
  `encryptionKeys` key rings. Ciphertexts of the old format are not read.
  `service-platform` was unreleased, so local databases are recreated
  rather than migrated.
- A product that stores a secret gets rotation and tenant binding without
  writing cryptography. A bug fix in the package reaches every product.
- Changing the format or the binding rules needs a new ADR. The `v1` tag
  leaves room for a later format next to this one.

## Amendment: the Vault provider

2026-12-02, FUN-55. `@funduslabs/secrets-vault` is the provider of
`vault://` references.

- **Pinned KV versions.** A Vault reference may name a KV v2 version:
  `vault://<mount>/<path>?version=<n>#<field>`, `n` from 1. No other query
  is allowed; a reference without a version reads the current one. Adding
  the optional part is a minor change of `@funduslabs/secrets`.
- **Mounts are allowlisted.** The provider reads only mounts listed in its
  configuration, each `kv` (KV v2) or `dynamic` (an engine that issues
  leased secrets). Vault's policy is the second line, not the only one.
- **Tenants.** A Vault connection names the tenants that may use it (`*`
  for all), and each mount may restrict paths with a prefix such as
  `fundus/{tenantId}/`. The provider checks tenant, mount and prefix before
  it calls Vault, for reads and for lease renewals and revocations alike.
- **Dynamic secrets belong to the caller.** Every read of a dynamic mount
  issues a new secret with its own lease; nothing is cached or renewed in
  the background. The caller decides the lifetime (per call, per session)
  and renews or revokes the lease. A secret with several fields (a
  database login) is read with `readDynamicSecret`, so all fields share one
  lease. Only the tenant a lease was issued to may renew or revoke it: the
  provider remembers issued leases, and accepts an unknown lease only on a
  path that is the tenant's own through a `{tenantId}` prefix. Live leases
  are never dropped from that memory (issuing fails at `maxLeases`
  instead), and a lease id Vault returns twice is refused, so a caching
  proxy cannot hand one secret to two tenants. The reported expiry of a
  lease the provider issued is capped at the expiry of the login token
  that issued it.
- **Errors carry no secrets.** Failures are `FundusError`s naming the
  reference (`secret_not_found`, `secret_field_missing`,
  `secret_forbidden`, `secret_provider_auth_failed`,
  `secret_provider_unavailable`, `secret_provider_rejected`,
  `secret_lease_invalid`); Vault's error text, values and credentials are
  never included, and the provider logs nothing. Redirects are refused so
  the token never reaches another host; plain HTTP is allowed only to
  loopback.

## Amendment: OAuth per person

2026-12-02, FUN-54. `@funduslabs/secrets` runs the OAuth flow a person
uses to connect to a target system (`createOAuthConnectionClient`), so
refresh tokens are stored like every other secret.

- **Stateless.** The module returns the target, the client and the grant
  as plain data with every secret encrypted; persistence, locking and
  events stay in the product. The pending authorization lives in the
  `state` itself: a random id, the PKCE verifier, issuer, client,
  redirect URI, token endpoint, whether `iss` is required, and expiry, encrypted with associated data `{ tenantId,
  principalId, session, use: "oauth_state" }`, so a callback completes
  only in the browser session of the person who started it. The product
  makes it single use: `completeAuthorization` calls its `consumeState`
  with the id before the code is exchanged.
- **Mix-up.** The callback must arrive at the redirect URI it started
  with, and `iss` (RFC 9207) must name the issuer, required when the
  server announced it at the start or announces it now. Targets without
  `iss` need a redirect URI unique to the target; redirect URIs carry no
  query.
- **Token binding.** Tokens are bound to the product's row (`record` and
  `id` required) plus tenant, principal, issuer, client and token kind
  (`oauth_access_token`, `oauth_refresh_token`). A client carries the
  issuer it is registered at and is never used with another. A
  registered client's secret is bound to tenant, issuer and client id; a
  pre-registered client's secret is a secret reference resolved for the
  tenant.
- **Restrictive profile.** Authorization code with `S256` PKCE only;
  servers that do not announce `S256` are refused. Protected Resource
  Metadata must name exactly the requested resource and server metadata
  the issuer it was fetched for. Only `Bearer` tokens. HTTPS only, no
  redirects, bodies up to 1 MiB. Internal addresses are refused as IP
  literals, `localhost` names and resolved addresses of host names;
  loopback only with `allowLoopback` (development). `isAllowedUrl`, the
  product's egress policy, is required; against DNS rebinding only an
  allowlist or an egress proxy is complete. A target without resource
  metadata needs a configured issuer and gets no resource indicator.
- **Errors.** `invalid_grant` is `oauth_grant_invalid` (the product marks
  the connection broken); errors carry only known OAuth error codes,
  never the target's `error_description`, a token, or more of a URL
  than its origin.
- Out of scope: token exchange (RFC 8693) and ID-JAG (Fundus Cloud,
  G-0011 §9), refresh tokens kept in the customer's vault.

## Amendment: the Azure Key Vault provider

2026-12-02, FUN-56. `@funduslabs/secrets-azure-key-vault` is the provider
of `azkv://` references. It follows the Vault provider's rules and adds:

- **Vaults are allowlisted.** Only vaults listed in the configuration are
  read, each with the tenants that may use it. Key Vault RBAC is the second
  line.
- **Tenant prefixes in shared vaults.** Key Vault names allow only letters,
  digits and `-` and are case-insensitive. A vault's `secretPrefix` may
  hold `{tenantId}`, always followed by `--`; it stands for the tenant id
  with `_` written as `-`, and only tenant ids of lower-case letters, digits
  and single `_` can fill it. Such an id never contains `--`, so no tenant's
  prefix is the start of another's. Names are compared in lower case.
- **Auth through Microsoft Entra ID** with workload identity, managed
  identity, a client secret or a client certificate (signed assertion), all
  configured by reference. The token is renewed after 80 % of its lifetime
  and once more on a `401`.
- **Only active secrets.** A secret that is disabled, expired (`exp`) or
  not yet valid (`nbf`), or that Key Vault refuses as `SecretDisabled`, is
  refused with `secret_inactive`, and its expiry is
  returned as `expiresAt` and bounds the cache. Secrets that back a Key
  Vault certificate (`managed`) are refused, because their value is a
  private key; keys and certificates are out of scope. These are the
  restrictive choices and can be revisited.
- **Errors carry no secrets.** Key Vault's error text and Entra's error
  description are never included; a refused login reports only a known
  OAuth `error` name and numeric `error_codes`. Key Vault's answer must
  name the requested vault, secret and version.

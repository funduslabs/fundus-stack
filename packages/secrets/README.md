# @fundusstack/secrets

Secrets and credentials of every Fundus deployable: stored
secrets are envelope encrypted with a data key per tenant, products keep only `secret://` references, the platform
reads secrets of a customer's system through the contract of secret sources, logs never show a secret, and people
connect to target systems with OAuth.

Every function and every method of a returned object that can fail returns an `IResult` of `@fundusstack/platform-sdk/core`
(a `Promise` of one when it is asynchronous) and never throws: check `isOk` before using the value. The `cause`
of an error holds what used to be its `details`, e.g. the OAuth error code; it is logged, never sent to a client.

The package runs in Node.js. Only `@fundusstack/platform-sdk/secrets` also runs in a browser: it holds the helpers of
`secret://` references alone (`parseSecretUri`, `formatSecretUri`, `isSecretName`, `isSecretPath`, `ISecretUri`).

| Export                                                           | Purpose                                                                                                                                                                                                                                                          |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `keyRingSchema`                                                  | zod schema of a key ring in `fundus.config.yaml` (`active`, `keys`); parses to a `IKeyRing`                                                                                                                                                                      |
| `createKeyRing`                                                  | The same from code; `invalid_config` for a bad key id, key or active key                                                                                                                                                                                         |
| `createDataKeys`                                                 | One data key per owner, wrapped by key management: `keyRingOf`, `rotate`, `rewrap`, `remove`                                                                                                                                                                     |
| `keyManagementSchema`                                            | zod schema of a key management section (`type: file` or `transit`); `createKeyManagement` makes it                                                                                                                                                               |
| `generateDataKey`                                                | A new key: base64 of 32 random bytes (like `openssl rand -base64 32`)                                                                                                                                                                                            |
| `encryptSecret`                                                  | `encryptSecret({ keyRing, plaintext, associatedData })` → `v1.<keyId>.<iv>.<tag>.<ciphertext>`                                                                                                                                                                   |
| `decryptSecret`                                                  | `decryptSecret({ keyRing, ciphertext, associatedData })`; `encryption_key_unknown`, `secret_decryption_failed`                                                                                                                                                   |
| `needsReEncryption`                                              | Whether a ciphertext uses a key other than the active one                                                                                                                                                                                                        |
| `reEncryptSecret`                                                | Rotation step: re-encrypts with the active key, returns an up-to-date ciphertext unchanged                                                                                                                                                                       |
| `parseSecretUri`                                                 | `secret://<folder>/<NAME>`, such as `secret://payments/db/DB_PASSWORD`, to an `ISecretUri`; `undefined` for anything else                                                                                                                                        |
| `formatSecretUri`                                                | An `ISecretUri` back to its text                                                                                                                                                                                                                                 |
| `secretUriSchema`                                                | zod schema for a reference in configuration or API input                                                                                                                                                                                                         |
| `isSecretName`                                                   | Whether a name is bindable: a valid name of an environment variable, `[A-Z_][A-Z0-9_]*`, at most 128 characters                                                                                                                                                  |
| `isSecretPath`                                                   | Whether a path of a folder or source is valid: `/` or `/`-separated segments of `[A-Za-z0-9_.-]`, never `.` or `..`, at most 512 characters                                                                                                                      |
| `createSecretSourceClient`                                       | The client of one secret source for `service-platform`: `status`, `listSecretEntries`, `resolve`; see below                                                                                                                                                      |
| `secretSourceUrlSchema`                                          | zod schema of the URL a source is registered with: HTTPS, or HTTP inside the cluster (`isInternalAddress`)                                                                                                                                                       |
| `SECRET_SOURCE_CONTRACT_VERSION`, `SECRET_RESOLUTION_BATCH_SIZE` | `1.0.0`, the version of the contract; `100`, the most entries of one `POST /secret-resolutions`                                                                                                                                                                  |
| `redactSecrets`                                                  | Copy of a log value without secrets: fields with secret names and known secret values become `[REDACTED]`                                                                                                                                                        |
| `createOAuthConnectionClient`                                    | OAuth per person to a target system: discovery, client registration, PKCE, refresh with rotation, revocation; tokens encrypted, per tenant with its data key; moves ciphertexts from previous key rings                                                          |
| Types                                                            | `IKeyRing`, `IKeyRingConfig`, `IKeyManagement` (and its configs), `IDataKeys`, `IDataKeyStore`, `IStoredDataKey`, `IAssociatedData`, `ISecretUri`, `IResolvedSecret`, `ISecretResolver`, `ISecretResolveContext`, inputs                                         |
| Source types                                                     | `ISecretSourceClient`, `ISecretSourceClientConfig`, `ISecretSourceTokenRequest`, `ISecretSourceFetch`, `ISecretSourceFetchInit`, `ISecretSourceStatus`, `ISecretEntry`, `ISecretEntryPage`, `IListSecretEntriesArgs`, `ISecretLocation`, `ISecretSourceResult`   |
| OAuth types                                                      | `IOAuthConnectionClient`, `IOAuthConnectionClientConfig`, `IOAuthTarget`, `IOAuthClientCredentials`, `IOAuthClientAuthMethod`, `IOAuthGrant`, `IOAuthGrantOwner`, `IConnectionRow`, `IAuthorizationRequest`, `IAuthorizationState`, `IRevokeGrantResult`, inputs |

## Envelope encryption

Every service that stores a secret of a tenant encrypts it with the data key
of that tenant; the master key, which only the key management knows, encrypts
the data keys. Secrets of no tenant use the data key of the installation
(`installationKeyOwner`).

```yaml
platform:
  keyManagement: # keyManagementSchema
    type: file # a file, also a mounted Kubernetes secret
    active: k1
    keys:
      k1: /run/secrets/master-key # base64 of 32 bytes
    # or:
    # type: transit # OpenBao or HashiCorp Vault
    # address: https://openbao:8200
    # key: fundus # aes256-gcm96
    # tokenFile: /var/run/openbao/token # or token: ${env:OPENBAO_TOKEN}
```

```ts
const keyManagement = createKeyManagement(config.keyManagement);
if (!keyManagement.isOk) return keyManagement;
const dataKeys = createDataKeys({
  keyManagement: keyManagement.value,
  store, // a DataKeyStore over a table of the service's own schema
  cacheTtlMs: 60_000,
});

const keyRing = await dataKeys.keyRingOf(tenantId); // before the database transaction
if (!keyRing.isOk) return keyRing;
const associatedData = { tenantId, record: "identity_mfa_factor", id: factorId };
const stored = encryptSecret({ keyRing: keyRing.value, plaintext: secret, associatedData });
if (!stored.isOk) return stored;
const plain = decryptSecret({ keyRing: keyRing.value, ciphertext: stored.value, associatedData });
```

- **Store.** A table with the primary key (owner, version) that holds the
  wrapped key and when it was created. `insert` ignores an existing version,
  so replicas that start together agree on one key.
- **Master key rotation.** File: add the new key to `keys` on every replica,
  then make it `active`. Transit: rotate the key in the server. Then
  `dataKeys.rewrap(owners)` wraps the data keys again; no secret is encrypted
  again.
- **Data key rotation.** `dataKeys.rotate(owner)`, then `reEncryptSecret` for
  the stored secrets of that owner once the new key is active (twice
  `cacheTtlMs`).
- **Final deletion of a platform.tenant.** `dataKeys.remove(tenantId)` makes every
  secret of the tenant unreadable.
- **Transit policy.** `update` on `<mount>/encrypt/<key>` and
  `<mount>/decrypt/<key>`, `read` on `<mount>/keys/<key>`. Renewing the token
  is the job of an agent that writes `tokenFile`.

## Key rings

For keys that are not per tenant, such as the key of
`createOAuthConnectionClient`, a key ring holds them in the configuration.

```yaml
platform:
  connections:
    encryptionKeys:
      active: k2
      keys:
        k2: ${env:CONNECTION_KEY_K2}
        k1: ${file:/run/secrets/connection-key-k1}
```

```ts
const schema = z.object({ connections: z.object({ encryptionKeys: keyRingSchema }) });
const config = loadFundusConfig({ schema, section: "platform" });

const associatedData = { tenantId, record: "connection", id: connectionId };
const stored = encryptSecret({
  keyRing: config.connections.encryptionKeys,
  plaintext: secret,
  associatedData,
});
const secret = decryptSecret({
  keyRing: config.connections.encryptionKeys,
  ciphertext: stored,
  associatedData,
});
```

- **AES-256-GCM** with a random 96-bit IV per encryption. The version and
  the key id are authenticated too.
- **Associated data is required.** Bind every ciphertext at least to its
  tenant and row (`tenantId`, table, id). It is not stored; decryption with
  other values fails, so a ciphertext copied to another tenant or row is
  useless.
- **Key material is not reachable** from a `IKeyRing`: logging or serialising
  it shows only the key ids.

### Rotating a key without downtime

1. Generate a new key (`generateDataKey`) and add it to `keys` on every
   replica, keeping `active` as it is. Never reuse key bytes under a new id.
2. Once every replica has it, set `active` to the new key. New secrets use
   it; old ones still decrypt.
3. Once every replica runs with the new `active` key, re-encrypt stored
   secrets: for each row `needsReEncryption` finds, call `reEncryptSecret`
   and write the result only if the row still holds the ciphertext you read
   (row lock or `WHERE secret = <old>`), so a concurrent change wins.
4. Remove the old key once no ciphertext names it.

Rotate a key long before it has encrypted 2³² values (random IVs).

## Secret references

Products and their records hold references, never values: `secret://<folder>/<NAME>`, such as
`secret://payments/db/DB_PASSWORD`, or `secret://DB_PASSWORD` at the top level. The secrets feature of
`service-platform` stores the secret and resolves it for the services it is bound to. `ISecretResolver` is what
resolves a reference for a service, such as the client of the platform's SDK, and `createOAuthConnectionClient` takes
one for the `clientSecret.reference` of a pre-registered client.

## Secret sources

A secret source is a system of a customer, or a ready-made integration, that holds secrets the platform reads on
demand. It implements one small open HTTP contract
([`openapi/secretSource.v1.json`](./openapi/secretSource.v1.json), also exported as
`@fundusstack/secrets/secretSource.v1.json`), relative to the URL it is registered with:

| Operation                               | Answer                                                                                                                  |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `GET /status`                           | `200` with `meta.status` `ok` and `meta.contractVersion`, or `503 secret_source_unavailable`                            |
| `GET /secret-entries?filter[path]=/a/b` | The secrets and folders one level below the path (`kind`, `name`, `version`, `updatedAt`), cursor pagination, no values |
| `POST /secret-resolutions`              | For up to 100 `{ path, name }`, a result per entry in `meta.secret`: the value or an error; `Cache-Control: no-store`   |

Only `service-platform` calls a source. Every call carries a JWT of the platform: `iss` the issuer of the tenant,
`aud` the URL of the source, the claim `tenantId`, and an `exp` of at most 60 seconds. HTTPS is required, except
for an address inside the cluster; mutual TLS is optional, with a client certificate of the tenant CA. Names must be
valid names of environment variables; mapping the names of the system behind the source is the job of the source.

```ts
const source = createSecretSourceClient({
  url: registered.url, // secretSourceUrlSchema checked it on registration
  token: ({ tenantId, audience }) => signSourceJwt({ tenantId, audience }), // exp at most 60 s
  fetch: mtls ? createMtlsFetch(tenantIdentity)?.fetch : wayOutFetch, // optional
});
if (!source.isOk) return source; // invalid_config: an unusable URL
const status = await source.value.status({ tenantId }); // "Test connection"
const page = await source.value.listSecretEntries({ path: "/payments", size: 50 }, { tenantId });
const results = await source.value.resolve([{ path: "/payments/db", name: "DB_PASSWORD" }], { tenantId });
// results.value: [{ path, name, value }] or [{ path, name, error }], in the order asked
```

The client asks on every call and never caches, logs or stores a value; caching is the job of its caller. A redirect
is never followed. `resolve` sends batches of 100 and answers a malformed location with `invalid_secret_path`
without sending it; an answer that does not hold one result per entry, in order, is `secret_source_rejected` as a
whole. For tests, and as a reference for people who build a source, `startFakeSecretSource` of
`@fundusstack/testing` is a source with fixed secrets in memory.

| Error code                  | Meaning                                                                                 |
| --------------------------- | --------------------------------------------------------------------------------------- |
| `invalid_secret_path`       | A malformed path or name, nothing was sent; or the source cannot address the path (400) |
| `invalid_params`            | A page size outside 1 to 200 or an empty cursor, nothing was sent (400)                 |
| `secret_not_found`          | No folder at the listed path, or no secret for one result (404)                         |
| `secret_forbidden`          | For one result: the source refused the tenant this secret (403)                         |
| `secret_source_auth_failed` | The source refused the token or the client certificate (502)                            |
| `secret_source_rejected`    | Another refusal, an answer outside the contract, or a value larger than 64 KiB (502)    |
| `secret_source_unavailable` | Not reachable, timed out, redirect, `429` (with `cause.retryAfter`) or `5xx` (503)      |

## Redaction

```ts
logger.info("upstream call failed", redactSecrets({ url, headers, error: message }, { secrets: [token] }));
```

Fields whose names end in `password`, `passphrase`, `secret`, `token`,
`apiKey`, `authorization`, `cookie`, `privateKey`, `credential(s)`,
`encryptionKey(s)` or `presharedKey` are hidden, at any depth. Errors and
other objects come back as plain data, binary data as `[REDACTED]`. References
(`secretReference`) stay readable.

## OAuth per person to a target system

`createOAuthConnectionClient` runs the OAuth flow to a target system, such
as a vendor's MCP server, once per person, so nobody keeps a personal
token on their laptop. It is stateless: it returns plain data (the
target, the client, the grant) with every secret encrypted by the key
ring, and the product stores it.

```ts
const created = createOAuthConnectionClient({
  keyRing: config.connections.encryptionKeys,
  secretResolver,
  isAllowedUrl: (url) => allowedTargetHosts.has(url.host), // the product's egress policy
  wayOut: createWayOutFetch({ wayOutUrl, token: () => gatewayTokenOf(tenantId) }), // @fundusstack/server
});
if (!created.isOk) return created;
const oauth = created.value;
// Every method below returns an IResult; the checks of `isOk` are left out.

// 1. Discovery (RFC 9728, RFC 8414), e.g. after the target answered 401.
const target = await oauth.discoverOAuthTarget({
  resource: "https://mcp.vendor.example/mcp",
  wwwAuthenticate,
});

// 2. A client: pre-registered (secret by reference) or registered now (RFC 7591).
const client =
  preRegistered ?? (await oauth.registerClient({ target, tenantId, redirectUris, clientName: "Fundus" }));

// 3. Send the person to the target (code flow, PKCE S256, resource indicator).
//    The redirect URI carries the connection id, so it is unique per target.
const owner = { tenantId, principalId };
const sessionBinding = sha256(sessionId); // only this browser session holds it
const redirectUri = `https://gateway.example.com/connections/${connectionId}/callback`;
const { url } = oauth.startAuthorization({ target, client, owner, redirectUri, sessionBinding });

// 4. Callback: exchange the code; the state is used once.
const grant = await oauth.completeAuthorization({
  target,
  client,
  owner,
  sessionBinding,
  redirectUri: callbackUrlWithoutQuery,
  parameters: query,
  associatedData: { record: "connection", id: connectionId },
  consumeState: (id, expiresAt) => usedStates.insertIfAbsent(id, expiresAt),
});

// 5. Use, refresh (store the result: it may hold a rotated refresh token), revoke.
const token = oauth.accessTokenOf({ grant, owner, associatedData });
const renewed = await oauth.refreshGrant({ target, client, grant, owner, associatedData });
await oauth.revokeGrant({ target, client, grant, owner, associatedData });
```

- **Discovery.** Protected Resource Metadata comes from the
  `resource_metadata` of the `401` challenge or the well-known URL (with
  the path and query, then at the root); its `resource` must be exactly
  the requested one. The authorization server's metadata (RFC 8414,
  OpenID Connect Discovery as fallback) must name exactly the issuer it
  was fetched for and offer the code flow with `S256`. A target without
  resource metadata needs a configured `issuer`; no resource indicator
  is sent to it then.
- **Requests.** HTTPS only, no redirects, a timeout (`timeout`, default
  10 s), bodies up to 1 MiB. Loopback hosts are refused, but with
  `isLoopbackAllowed` (plain HTTP included), for tests. `isAllowedUrl` is
  required: the product's egress policy, e.g. an allowlist of target hosts.
- **Way out.** `wayOut` is required: every request leaves through
  `service-gateway` (policy § 9.5 (6)) and the service connects to no URL a
  tenant entered. The gateway checks the address it connects to, so private
  addresses are accepted unless it blocks them, and DNS rebinding cannot
  slip through; a refused address is `oauth_url_forbidden`. Make one client
  per tenant with that tenant's JWT:

  ```ts
  createOAuthConnectionClient({
    keyRing,
    isAllowedUrl,
    wayOut: createWayOutFetch({ wayOutUrl, token: () => gatewayTokenOf(tenantId) }), // @fundusstack/server
  });
  ```

- **Clients.** A client carries the `issuer` it is registered at and is
  never used with another, so a target whose metadata changes does not
  receive the client secret.
- **`state`.** Holds a random id, the PKCE verifier, issuer, client and
  redirect URI, encrypted and bound to the person's tenant, principal and
  browser session (`sessionBinding`). It completes only in that session,
  for that target and client, within `authorizationTtl` (default 10
  minutes), and only once: `consumeState` must record the id atomically.
- **Mix-up.** The callback must arrive at the redirect URI the
  authorization started with, and `iss` (RFC 9207) must name the issuer;
  it is required when the server announces it. For targets without
  `iss`, use a redirect URI unique to the target (e.g. with the
  connection id), from the product's trusted callback route. Redirect
  URIs carry no query. The state also keeps whether `iss` was required
  and the token endpoint, so a target changed in the meantime does not
  relax the checks. The callback's shape (`state`, exactly one of `code`
  and `error`, each once) is checked before the state is used up.
- **Tokens.** Access and refresh tokens are encrypted and bound to the
  product's row (`associatedData`, a `IConnectionRow` with `record` and
  `id`) plus tenant, principal, issuer, client
  and which token it is. A token copied to another person, row or client
  does not decrypt. A registered client's secret is bound to its tenant,
  issuer and client id. A secret reference is resolved for the tenant.
- **Refresh.** Serialize refreshes per connection (row lock): with
  rotation the old refresh token stops working, so a second concurrent
  refresh fails. Store the returned grant every time.
- **Data keys.** With envelope encryption, give the client the tenant's
  data key (`keyRing: await dataKeys.keyRingOf(tenantId)`) and make one
  client per tenant; making one is cheap. A pre-registered client's
  secret can be stored too: `encryptClientSecret({ tenantId, issuer,
  clientId, clientSecret })` returns the `clientSecret` to store, bound
  like a registered one.
- **Moving keys.** `previousKeyRings` only decrypt, e.g. the key ring of
  the installation that encrypted tokens before data keys. A migration
  runs `reEncryptGrant` and `reEncryptClientSecret` over the stored rows
  and writes back what changed; both return a result with the same object
  when it is already under the active key. Then drop the previous ring.

| Error code                   | Meaning                                                                                                  |
| ---------------------------- | -------------------------------------------------------------------------------------------------------- |
| `oauth_grant_invalid`        | `invalid_grant` or no refresh token: revoked or expired; mark the connection broken (409)                |
| `oauth_client_invalid`       | The target refused the client (`invalid_client`); register again or fix the secret                       |
| `oauth_state_invalid`        | The `state` was changed, expired, or belongs to another person, target or client                         |
| `oauth_callback_invalid`     | No `state` or `code`, or the response names another issuer                                               |
| `oauth_authorization_denied` | The person or the target declined; `cause.error` holds the OAuth error code                              |
| `oauth_discovery_failed`     | No metadata, malformed metadata, or metadata for another resource or issuer                              |
| `oauth_target_unsupported`   | No `S256` PKCE, no code flow, or no registration endpoint for `registerClient`                           |
| `oauth_url_forbidden`        | A URL is not HTTPS, is loopback, holds user info or a fragment, `isAllowedUrl` or the way out refused it |
| `oauth_target_rejected`      | Another OAuth error, or a malformed response                                                             |
| `oauth_target_unavailable`   | Network failure, timeout, redirect or `5xx` (503)                                                        |

Errors carry known OAuth error codes only and URLs as their origin, never
`error_description`, a token, or a URL's path, query or user info.
Revocation authenticates the way the server announces for its revocation
endpoint, `client_secret_basic` when it says nothing (RFC 8414).
Token exchange (RFC 8693), ID-JAG and refresh tokens kept in the
customer's vault are not part of this module.

## Tests

`pnpm test` runs the tests in `test/`. They import the package only by its name
`@fundusstack/secrets`, as its consumers do. MSW plays the OAuth servers and the
failing secret sources; the contract tests of the client run against `startFakeSecretSource` of `@fundusstack/testing`
and check its answers against `openapi/secretSource.v1.json`.

# @fundusstack/secrets-vault

Reads `vault://` references (`ISecretReference` of
[`@fundusstack/secrets`](../secrets/README.md)) at runtime over Vault's HTTP
API, with dynamic secrets and leases.

**Deprecated.** Open-source services no longer read a customer's vault
themselves: they resolve references through the secret provider contract
(`createSecretProviderClient` of `@fundusstack/secrets`). This package is
frozen and is removed once its last user has moved to that contract.

| Export                      | Purpose                                                                               |
| --------------------------- | ------------------------------------------------------------------------------------- |
| `vaultConfigSchema`         | zod schema of one Vault in `fundus.config.yaml`; parses to a `VaultConfig`            |
| `createVaultSecretProvider` | `resolve` of `vault://` plus `readDynamicSecret`, `renewLease`, `revokeLease`         |
| `VaultSecretProvider`       | Its type                                                                              |
| `VaultResolvedSecret`       | What `resolve` returns: `value`, `version`, `expiresAt`, `lease`                      |
| `VaultConfig`               | Address, namespace, auth, tenants, mounts, `cacheTtl`, `timeout`                      |
| `VaultAuthConfig`           | `token`, `approle` (`roleId`, `secretId`) or `kubernetes` (`role`, `jwtFile`)         |
| `VaultMountConfig`          | `kind: kv \| dynamic`, optional `pathPrefix` with `{tenantId}`                        |
| `DynamicSecret`             | Every field of a dynamic secret and its `VaultLease` (`id`, `renewable`, `expiresAt`) |
| `DynamicSecretPath`         | `{ mount, path }` of a dynamic secret, e.g. `database`, `creds/readonly`              |
| `RenewLeaseInput`           | `{ leaseId, increment? }`, increment in milliseconds                                  |
| `RevokeLeaseInput`          | `{ leaseId }`                                                                         |

## Configuration

```yaml
gateway:
  vault:
    address: https://vault.example.com:8200
    namespace: platform # Vault Enterprise only
    auth:
      method: approle # or token, kubernetes
      roleId: ${env:VAULT_ROLE_ID}
      secretId: ${file:/run/secrets/vault-secret-id}
    tenants: "*" # or a list of tenant ids
    mounts:
      secret: { kind: kv, pathPrefix: "fundus/{tenantId}/" }
      database: { kind: dynamic }
    cacheTtl: 30s # KV values; 0s turns the cache off
    timeout: 10s # per request, at most 24d
    maxLeases: 10000 # live leases tracked; more fail until some end
```

```ts
const schema = z.object({ vault: vaultConfigSchema });
const config = loadFundusConfig({ schema, section: "gateway" });
const vault = createVaultSecretProvider(config.vault);
const { value } = await vault.resolve(reference, { tenantId });
```

- **Auth.** `token` uses the token as it is (renew it outside, or prefer
  the others). `approle` logs in at `auth/<mount>/login` (`mount` defaults
  to `approle`). `kubernetes` reads the service account token from
  `jwtFile` (default
  `/var/run/secrets/kubernetes.io/serviceaccount/token`) at every login.
  The provider logs in again after 80 % of the token's lifetime, and once
  more when Vault answers `403` with `invalid token` (not on a plain policy
  denial).
- **Only listed mounts are read.** A mount is `kv` (KV version 2) or
  `dynamic` (an engine that issues leased secrets on `GET`, such as
  `database` or `aws`).
- **Tenants.** `tenants` names who may use this Vault. A `pathPrefix` such
  as `fundus/{tenantId}/` limits each tenant to its own paths. Both are
  checked before Vault is called, also for lease renewals and revocations.
- **Transport.** HTTPS, or plain HTTP to `localhost` only (a Vault agent).
  Redirects are refused, so the token never goes to another host; point
  `address` at the active node or a load balancer that forwards.

## KV v2

```ts
await resolver.resolve("vault://secret/fundus/ten_a/github#token", { tenantId: "ten_a" });
// { value: "…", version: "4" }
await resolver.resolve("vault://secret/fundus/ten_a/github?version=3#token", { tenantId: "ten_a" });
```

Values are kept in memory for `cacheTtl` per tenant, path and version, so
a rotated secret shows up after at most that long.

## Dynamic secrets

Every read of a dynamic mount issues a **new** secret with its own lease.
The caller decides how long it lives, for example per session or per
call, and renews or revokes it:

```ts
const { data, lease } = await vault.readDynamicSecret(
  { mount: "database", path: "creds/readonly" },
  { tenantId },
);
// data.username and data.password belong to the same lease
await vault.renewLease({ leaseId: lease.id, increment: 15 * 60_000 }, { tenantId });
await vault.revokeLease({ leaseId: lease.id }, { tenantId });
```

`resolver.resolve("vault://database/creds/readonly#password", …)` works
too and returns the `lease` with the value, but each call issues another
secret: read a username and password pair with `readDynamicSecret`, never
with two `resolve` calls. Nothing renews or revokes leases in the
background; a lease the caller forgets ends at its TTL.

**Lease ownership.** Only the tenant a lease was issued to may renew or
revoke it. The provider remembers the leases it issued in memory; a lease
it does not know (issued by another replica or before a restart) can be
renewed or revoked only on a path that is the tenant's own through a
`{tenantId}` prefix. On a path several tenants share, such leases simply
end at their TTL. For leases this provider issued, `expiresAt` is never
later than the expiry of the login token that issued it, because Vault
revokes a token's leases with the token; a renewal of an unknown lease
reports Vault's lease duration only. Live leases are never dropped from
memory: at `maxLeases` live leases, issuing fails with
`secret_provider_unavailable` until leases are revoked or end. A lease id
Vault returns twice (a caching Vault Agent or proxy in front of a dynamic
mount) is refused, so one secret never reaches two tenants; do not cache
dynamic secrets in an agent.

The Vault policy needs `read` on the paths and `update` on
`sys/leases/renew` and `sys/leases/revoke`.

## Errors

| Code                          | Status | When                                                                     |
| ----------------------------- | ------ | ------------------------------------------------------------------------ |
| `invalid_secret_reference`    | 400    | Malformed reference or path, or a version on a dynamic mount             |
| `secret_forbidden`            | 403    | Tenant, mount or prefix not allowed, or Vault's policy refuses           |
| `secret_not_found`            | 404    | No secret (or no such version) at the path                               |
| `secret_field_missing`        | 404    | The secret has no such field (a dynamic secret's lease is revoked first) |
| `secret_lease_invalid`        | 400    | Malformed lease id                                                       |
| `secret_lease_invalid`        | 409    | Vault cannot renew the lease (revoked, expired, not renewable)           |
| `secret_provider_auth_failed` | 502    | The login was refused or the Kubernetes token file is unreadable         |
| `secret_provider_rejected`    | 502    | Vault rejected the request or answered unexpectedly                      |
| `secret_provider_unavailable` | 503    | Vault unreachable, timed out, sealed or failing                          |

Messages name the reference, or a lease by its path without the id. Vault's
own error text, secret values and credentials never appear, and the
provider logs nothing.

## Tests

The tests are in `test/` and import the package only by its name
`@fundusstack/secrets-vault`, as its consumers do.

`pnpm test` runs the tests against a fake Vault served by MSW. `pnpm test:features` runs
`*.containers.test.ts` against Vault in dev mode and PostgreSQL
(`startVault`, `startPostgres` of `@fundusstack/testing`): KV reads,
version pinning, caching, AppRole and token auth, and database credentials
with renew and revoke.

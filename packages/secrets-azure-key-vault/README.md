# @fundusstack/secrets-azure-key-vault

Reads `azkv://` references at runtime over Key Vault's REST API.

**Deprecated.** Open-source services no longer read a customer's vault
themselves: they resolve references through the secret provider contract
(`createSecretProviderClient` of [`@fundusstack/secrets`](../secrets/README.md)).
This package is frozen and is removed once its last user has moved to that
contract.

Only secrets are read; Key Vault keys and certificates are out of scope.

| Export                              | Purpose                                                                                 |
| ----------------------------------- | --------------------------------------------------------------------------------------- |
| `azureKeyVaultConfigSchema`         | zod schema of the provider in `fundus.config.yaml`; parses to an `AzureKeyVaultConfig`  |
| `createAzureKeyVaultSecretProvider` | The provider of `azkv://` references                                                    |
| `AzureKeyVaultSecretProvider`       | Its type: `resolve` of a parsed or textual reference to `value`, `version`, `expiresAt` |
| `AzureKeyVaultSecretReference`      | A parsed `azkv://<vault>/<secret>[/<version>]`                                          |
| `AzureKeyVaultConfig`               | Cloud, authority host, auth, vaults, `cacheTtl`, `timeout`                              |
| `AzureKeyVaultAuthConfig`           | `workloadIdentity`, `managedIdentity`, `clientSecret` or `clientCertificate`            |
| `AzureVaultConfig`                  | One allowed vault: `url`, `tenants`, optional `secretPrefix` with `{tenantId}--`        |
| `AzureCloud`                        | `public`, `usgov` or `china`: Entra login host, Key Vault DNS suffix and token audience |

## Configuration

```yaml
gateway:
  azureKeyVault:
    cloud: public # or usgov, china
    auth:
      method: workloadIdentity # or managedIdentity, clientSecret, clientCertificate
      entraTenantId: ${env:AZURE_TENANT_ID}
      clientId: ${env:AZURE_CLIENT_ID}
      # tokenFile: /var/run/secrets/azure/tokens/azure-identity-token
    vaults:
      example-kv: { tenants: "*", secretPrefix: "fundus-{tenantId}--" }
      ten-a-kv: { tenants: [ten_a] }
    cacheTtl: 30s # 0s turns the cache off
    timeout: 10s # per request, at most 24d
```

```ts
const schema = z.object({ azureKeyVault: azureKeyVaultConfigSchema });
const config = loadFundusConfig({ schema, section: "gateway" });
const azureKeyVault = createAzureKeyVaultSecretProvider(config.azureKeyVault);
const { value } = await azureKeyVault.resolve("azkv://example-kv/fundus-ten-a--github", { tenantId });
```

### Auth

All methods get a Microsoft Entra token for Key Vault
(`https://vault.azure.net/.default` in the public cloud) and get a new one
after 80 % of its lifetime, and once more when Key Vault answers `401`.

| `method`            | Settings                                                                     | Use it on                                          |
| ------------------- | ---------------------------------------------------------------------------- | -------------------------------------------------- |
| `workloadIdentity`  | `entraTenantId`, `clientId`, `tokenFile` (read at every login)               | AKS with the workload identity webhook             |
| `managedIdentity`   | optional `clientId` (user-assigned), `endpoint`, `identityHeader`            | VMs, AKS pod identity, App Service, Container Apps |
| `clientSecret`      | `entraTenantId`, `clientId`, `clientSecret`                                  | Anywhere; prefer the others                        |
| `clientCertificate` | `entraTenantId`, `clientId`, `certificate`: PEM with certificate and RSA key | Anywhere without a managed identity                |

- **Workload identity** sends the federated token from `tokenFile` as the
  client assertion. Use the `AZURE_TENANT_ID` and `AZURE_CLIENT_ID` the
  webhook sets.
- **Managed identity** calls the instance metadata service
  (`http://169.254.169.254/metadata/identity/oauth2/token`) by default. On
  App Service and Container Apps set `endpoint: ${env:IDENTITY_ENDPOINT}`
  and `identityHeader: ${env:IDENTITY_HEADER}`. Plain HTTP is allowed to
  loopback and link-local (`169.254.0.0/16`) endpoints, and to private
  (RFC 1918) addresses only together with `identityHeader`, where App
  Service has placed its endpoint. A token's absolute `expires_on` wins
  over `expires_in`, because the endpoint may hand out a cached token; a
  token that expired while it was fetched is refused.
- **Client certificate** signs a client assertion (PS256 with
  `x5t#S256`); give the PEM by reference (`${file:/run/secrets/kv-client.pem}`).
  An unreadable PEM, an RSA key under 2048 bits or a key that does not
  match the certificate is `invalid_config` when the provider is created.
- `authorityHost` overrides the Entra login host of the cloud, and `url`
  on a vault overrides `https://<vault>.<suffix>` (a local stub, a proxy).
  These are trusted operator settings: the authority receives the client
  credential and the vault URL receives the bearer token. Key Vault's
  answer must still name `https://<vault>.<suffix of the cloud>`, so other
  Azure-compatible clouds with their own suffix are not supported.

### Vaults, tenants and secret prefixes

- **Only listed vaults are read.** Vault names are case-insensitive, like
  in Azure. Key Vault RBAC or access policies are the second line, not the
  only one: give the identity `Key Vault Secrets User` on the vaults only.
- **Tenants.** `tenants` names who may read a vault (`*` for every tenant).
  One vault per tenant is the simplest isolation.
- **Shared vaults.** A `secretPrefix` limits the secret names a tenant may
  read. Key Vault names hold only letters, digits and `-`, so
  `{tenantId}` stands for the tenant id with `_` written as `-`, and must
  be followed by `--`: `fundus-{tenantId}--` gives tenant `ten_a` the
  secrets `fundus-ten-a--*`. The `--` ends the tenant id unambiguously, so
  tenant `ten` cannot read `fundus-ten-a--*`. Only tenant ids of lower-case
  letters, digits and single `_` (every Fundus id) can fill `{tenantId}`;
  other tenants are refused.
- All of this is checked before Entra ID or Key Vault is called.
- **Transport.** HTTPS, or plain HTTP to `localhost` only (and to
  link-local addresses for managed identity). Redirects are refused,
  so a token never goes to another host.

## Resolving

```ts
await resolver.resolve("azkv://example-kv/fundus-ten-a--github", { tenantId: "ten_a" });
// { value: "…", version: "0123…", expiresAt?: Date }
await resolver.resolve("azkv://example-kv/fundus-ten-a--github/0123456789abcdef0123456789abcdef", {
  tenantId: "ten_a",
});
```

- A caller's `signal` cancels its own wait, also for a login other calls
  share, without cancelling that login.
- Without a version the current version is read; a version pins it. The
  `id` in Key Vault's answer must name the same vault, secret and version.
- `expiresAt` is the secret's `exp` attribute. A secret that is disabled,
  expired or not yet valid (`nbf`) is refused with `secret_inactive`, also
  when Key Vault itself refuses it as `SecretDisabled`.
- Values are kept in memory for `cacheTtl` per tenant, vault, secret and
  version, never past `expiresAt`, so a rotated secret shows up after at
  most that long. A timer drops each entry when it ends, so values do not
  stay in memory.
- A secret that backs a Key Vault certificate (`managed`) is refused: its
  value is the certificate's private key.

## Errors

| Code                          | Status | When                                                                                           |
| ----------------------------- | ------ | ---------------------------------------------------------------------------------------------- |
| `invalid_secret_reference`    | 400    | Malformed reference                                                                            |
| `secret_forbidden`            | 403    | Vault, tenant or prefix not allowed, Key Vault refuses, or a certificate secret                |
| `secret_not_found`            | 404    | No such secret or version                                                                      |
| `secret_inactive`             | 409    | The secret is disabled, expired or not yet valid                                               |
| `secret_provider_auth_failed` | 502    | Entra ID refused the login, the token file is unreadable, or Key Vault refused the token twice |
| `secret_provider_rejected`    | 502    | Key Vault rejected the request or answered unexpectedly                                        |
| `secret_provider_unavailable` | 503    | Entra ID or Key Vault unreachable, timed out, throttling or failing                            |
| `invalid_config`              | 500    | Bad certificate, or a credential a header cannot carry                                         |

Messages name the reference. Key Vault's error text, Entra's error
description, secret values and credentials never appear; a refused login
carries only Entra's `error` (if it is a known OAuth error name) and
numeric `error_codes` in `details`. The
provider logs nothing.

## Tests

The tests are in `test/` and import the package only by its name
`@fundusstack/secrets-azure-key-vault`, as its consumers do.

`pnpm test` runs the tests against an MSW stub of the Entra token
endpoint, the managed identity endpoint and the Key Vault REST API (there
is no official Key Vault emulator).

### Manual check against a real vault

Run this before releasing changes to the request or auth code.

```bash
az group create -n fundus-kv-check -l westeurope
az keyvault create -n <vault> -g fundus-kv-check --enable-rbac-authorization true
az ad sp create-for-rbac -n fundus-kv-check   # note appId, password, tenant
az role assignment create --assignee <appId> --role "Key Vault Secrets User" \
  --scope "$(az keyvault show -n <vault> --query id -o tsv)"
az role assignment create --assignee "$(az ad signed-in-user show --query id -o tsv)" \
  --role "Key Vault Secrets Officer" --scope "$(az keyvault show -n <vault> --query id -o tsv)"
az keyvault secret set --vault-name <vault> -n fundus-ten-a--check --value first
az keyvault secret set --vault-name <vault> -n fundus-ten-a--check --value second
```

With `auth: { method: clientSecret, entraTenantId: <tenant>, clientId: <appId>, clientSecret: <password> }`
and `vaults: { <vault>: { tenants: [ten_a], secretPrefix: "fundus-{tenantId}--" } }`, check that:

1. `azkv://<vault>/fundus-ten-a--check` for `ten_a` returns `second` and its version;
2. the first version's id (`az keyvault secret list-versions`) pinned returns `first`;
3. the same reference for `ten_b` is `secret_forbidden` without a request;
4. `azkv://<vault>/fundus-ten-a--missing` is `secret_not_found`;
5. after `az keyvault secret set-attributes --enabled false` on the current version it is `secret_inactive`;
6. a wrong `clientSecret` is `secret_provider_auth_failed` with `entraError: invalid_client`.

Then `az group delete -n fundus-kv-check` (and purge the vault).

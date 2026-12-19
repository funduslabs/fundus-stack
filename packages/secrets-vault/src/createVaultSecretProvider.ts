import { authorizeLease } from "./authorizeLease.ts";
import { authorizePath } from "./authorizePath.ts";
import { createKvCache } from "./createKvCache.ts";
import { createLeaseBook } from "./createLeaseBook.ts";
import { createVaultClient } from "./createVaultClient.ts";
import type { VaultConfig } from "./interfaces/VaultConfig.ts";
import type { VaultSecretProvider } from "./interfaces/VaultSecretProvider.ts";
import { isVaultSegment } from "./isVaultSegment.ts";
import { issueDynamicSecret } from "./issueDynamicSecret.ts";
import { malformedReference } from "./malformedReference.ts";
import { renewVaultLease } from "./renewVaultLease.ts";
import { resolveVaultSecret } from "./resolveVaultSecret.ts";
import { revokeVaultLease } from "./revokeVaultLease.ts";

/**
 * The `SecretProvider` for `vault://` references against one Vault, over
 * its HTTP API. KV v2 mounts give the current or a pinned version, kept in
 * memory for `cacheTtl`; dynamic mounts issue a new secret with a lease on
 * every call, which the caller renews and revokes. Tenants, mounts and
 * path prefixes are checked before Vault is called. Errors are
 * `FundusError`s naming the reference, never a value; nothing is logged.
 *
 * ```ts
 * const vault = createVaultSecretProvider(config.vault);
 * const resolver = createSecretResolver([vault]);
 * const { value } = await resolver.resolve("vault://secret/fundus/ten_a/github#token", { tenantId: "ten_a" });
 * ```
 *
 * @param config - The Vault address, auth, mounts, tenants, cache lifetime and lease limit.
 * @returns The provider for the `vault` scheme, with dynamic secrets and lease renewal and revocation.
 */
export function createVaultSecretProvider(config: VaultConfig): VaultSecretProvider {
  const provider = {
    config,
    client: createVaultClient(config),
    cache: createKvCache(config.cacheTtl),
    leases: createLeaseBook(config.maxLeases),
  };
  return {
    scheme: "vault",
    resolve: (input, context) => resolveVaultSecret(provider, input, context),
    readDynamicSecret: async (input, context) => {
      if (!isVaultSegment(input.mount) || !input.path.split("/").every(isVaultSegment)) {
        throw malformedReference("The secrets engine path is malformed.");
      }
      const subject = `vault://${input.mount}/${input.path}`;
      const { tenantId } = context;
      const mount = authorizePath({ config, tenantId, mount: input.mount, path: input.path, subject });
      if (mount.kind !== "dynamic")
        throw malformedReference(`"${input.mount}" is not a dynamic secrets mount.`);
      return issueDynamicSecret(provider, input, context);
    },
    renewLease: (input, context) => renewVaultLease(provider, input, context),
    revokeLease: async (input, context) => {
      const issued = provider.leases.find(input.leaseId);
      const { tenantId } = context;
      const subject = authorizeLease({ config, tenantId, leaseId: input.leaseId, issued });
      await revokeVaultLease(provider, { id: input.leaseId, subject }, context.signal);
    },
  };
}

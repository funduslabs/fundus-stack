import type { SecretProvider, SecretResolveContext } from "@fundusstack/secrets";
import type { DynamicSecret } from "./DynamicSecret.ts";
import type { DynamicSecretPath } from "./DynamicSecretPath.ts";
import type { RenewLeaseInput } from "./RenewLeaseInput.ts";
import type { RevokeLeaseInput } from "./RevokeLeaseInput.ts";
import type { VaultLease } from "./VaultLease.ts";

/**
 * The `SecretProvider` of `vault://` references, made by
 * `createVaultSecretProvider`, with the lease operations of dynamic
 * secrets. Every operation checks the tenant against the configured
 * tenants, mounts and path prefixes before it calls Vault.
 */
export interface VaultSecretProvider extends SecretProvider<"vault"> {
  /** Issues a dynamic secret and returns all its fields under one lease. */
  readDynamicSecret(input: DynamicSecretPath, context: SecretResolveContext): Promise<DynamicSecret>;
  /** Extends a lease; `secret_lease_invalid` when Vault no longer knows it or cannot renew it. */
  renewLease(input: RenewLeaseInput, context: SecretResolveContext): Promise<VaultLease>;
  /** Revokes a lease, so the secret stops working at once. Revoking an unknown lease succeeds. */
  revokeLease(input: RevokeLeaseInput, context: SecretResolveContext): Promise<void>;
}

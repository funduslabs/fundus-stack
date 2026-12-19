import type { ISecretReference, ISecretResolveContext } from "@fundusstack/secrets";
import type { DynamicSecret } from "./DynamicSecret.ts";
import type { DynamicSecretPath } from "./DynamicSecretPath.ts";
import type { RenewLeaseInput } from "./RenewLeaseInput.ts";
import type { RevokeLeaseInput } from "./RevokeLeaseInput.ts";
import type { VaultLease } from "./VaultLease.ts";
import type { VaultResolvedSecret } from "./VaultResolvedSecret.ts";

/**
 * The provider of `vault://` references, made by
 * `createVaultSecretProvider`, with the lease operations of dynamic
 * secrets. Every operation checks the tenant against the configured
 * tenants, mounts and path prefixes before it calls Vault.
 */
export interface VaultSecretProvider {
  /** The scheme it resolves. */
  readonly scheme: "vault";
  /** Reads the current value of a reference. */
  resolve(reference: ISecretReference, context: ISecretResolveContext): Promise<VaultResolvedSecret>;
  /** Issues a dynamic secret and returns all its fields under one lease. */
  readDynamicSecret(input: DynamicSecretPath, context: ISecretResolveContext): Promise<DynamicSecret>;
  /** Extends a lease; `secret_lease_invalid` when Vault no longer knows it or cannot renew it. */
  renewLease(input: RenewLeaseInput, context: ISecretResolveContext): Promise<VaultLease>;
  /** Revokes a lease, so the secret stops working at once. Revoking an unknown lease succeeds. */
  revokeLease(input: RevokeLeaseInput, context: ISecretResolveContext): Promise<void>;
}

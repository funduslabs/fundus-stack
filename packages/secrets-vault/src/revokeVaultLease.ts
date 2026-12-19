import type { VaultProviderContext } from "./interfaces/VaultProviderContext.ts";
import { vaultErrorOf } from "./vaultErrorOf.ts";

/** Revokes a lease without asking the tenant again; `subject` names it in errors.
 *
 * @param provider - The client and lease book of the provider.
 * @param lease - The id of the lease and the subject that names it in errors.
 * @param signal - Aborts the request; absent when the revocation cannot be cancelled.
 */
export async function revokeVaultLease(
  provider: VaultProviderContext,
  lease: { readonly id: string; readonly subject: string },
  signal?: AbortSignal,
): Promise<void> {
  const response = await provider.client.request({
    method: "PUT",
    path: "sys/leases/revoke",
    body: { lease_id: lease.id },
    signal,
  });
  if (response.status !== 204 && response.status !== 200) throw vaultErrorOf(response.status, lease.subject);
  provider.leases.forget(lease.id);
}

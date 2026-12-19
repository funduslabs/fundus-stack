import type { VaultProviderContext } from "./interfaces/VaultProviderContext.ts";
import { vaultErrorOf } from "./vaultErrorOf.ts";

/** Revokes a lease without asking the tenant again; `subject` names it in errors. */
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

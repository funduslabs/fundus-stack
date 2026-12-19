import { FundusError } from "@fundusstack/core";
import type { ISecretResolveContext } from "@fundusstack/secrets";
import { authorizeLease } from "./authorizeLease.ts";
import type { RenewLeaseInput } from "./interfaces/RenewLeaseInput.ts";
import type { VaultLease } from "./interfaces/VaultLease.ts";
import type { VaultProviderContext } from "./interfaces/VaultProviderContext.ts";
import { leaseEnd } from "./leaseEnd.ts";
import { leaseResponseSchema } from "./leaseResponseSchema.ts";
import { unexpectedVaultAnswer } from "./unexpectedVaultAnswer.ts";
import { vaultErrorOf } from "./vaultErrorOf.ts";

/** Renews a lease of the context's tenant; `secret_lease_invalid` when Vault cannot renew it.
 *
 * @param provider - The configuration, client and lease book of the provider.
 * @param input - The id of the lease and, if wanted, the increment to renew it by.
 * @param context - The tenant that owns the lease and the signal that aborts the request.
 * @returns The lease with its new end; `secret_lease_invalid` when Vault cannot renew it.
 */
export async function renewVaultLease(
  provider: VaultProviderContext,
  input: RenewLeaseInput,
  context: ISecretResolveContext,
): Promise<VaultLease> {
  const { config, client, leases } = provider;
  const issued = leases.find(input.leaseId);
  const subject = authorizeLease({ config, tenantId: context.tenantId, leaseId: input.leaseId, issued });
  const increment = input.increment === undefined ? {} : { increment: Math.ceil(input.increment / 1000) };
  const response = await client.request({
    method: "PUT",
    path: "sys/leases/renew",
    body: { lease_id: input.leaseId, ...increment },
    signal: context.signal,
  });
  if (response.status === 400) {
    throw new FundusError("secret_lease_invalid", `Vault cannot renew the lease "${subject}".`, {
      status: 409,
      details: { subject },
    });
  }
  if (response.status !== 200) throw vaultErrorOf(response.status, subject);
  const parsed = leaseResponseSchema.safeParse(response.body);
  if (!parsed.success) throw unexpectedVaultAnswer(subject);
  const { lease_id: id, lease_duration: seconds, renewable } = parsed.data;
  const expiresAt = leaseEnd(seconds, issued?.tokenExpiresAt);
  if (issued !== undefined) leases.update(id, { ...issued, expiresAt });
  return { id, renewable, expiresAt: new Date(expiresAt) };
}

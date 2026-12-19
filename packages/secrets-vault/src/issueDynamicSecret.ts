import { FundusError } from "@fundusstack/core";
import type { ISecretResolveContext } from "@fundusstack/secrets";
import { encodeVaultPath } from "./encodeVaultPath.ts";
import type { DynamicSecret } from "./interfaces/DynamicSecret.ts";
import type { DynamicSecretPath } from "./interfaces/DynamicSecretPath.ts";
import type { VaultProviderContext } from "./interfaces/VaultProviderContext.ts";
import { leaseEnd } from "./leaseEnd.ts";
import { leaseResponseSchema } from "./leaseResponseSchema.ts";
import { stringFieldsOf } from "./stringFieldsOf.ts";
import { unexpectedVaultAnswer } from "./unexpectedVaultAnswer.ts";
import { vaultErrorOf } from "./vaultErrorOf.ts";

/**
 * Issues a dynamic secret at an authorised path.
 *
 * @param provider - The configuration, client and lease book of the provider.
 * @param input - The mount and path of the secrets engine to read.
 * @param context - The tenant the secret is issued for and the signal that aborts the request.
 * @returns The secret's fields with its lease; `secret_provider_unavailable` when the lease book is full, or the error of the Vault answer.
 */
export async function issueDynamicSecret(
  provider: VaultProviderContext,
  input: DynamicSecretPath,
  context: ISecretResolveContext,
): Promise<DynamicSecret> {
  const { config, client, leases } = provider;
  const subject = `vault://${input.mount}/${input.path}`;
  if (!leases.hasRoom()) {
    throw new FundusError("secret_provider_unavailable", "Too many live Vault leases; revoke unused ones.", {
      status: 503,
      details: { subject, maxLeases: config.maxLeases },
    });
  }
  const response = await client.request({
    method: "GET",
    path: `${input.mount}/${encodeVaultPath(input.path)}`,
    signal: context.signal,
  });
  if (response.status !== 200) throw vaultErrorOf(response.status, subject);
  const parsed = leaseResponseSchema.safeParse(response.body);
  if (!parsed.success) throw unexpectedVaultAnswer(subject);
  const { lease_id: id, lease_duration: seconds, renewable, data } = parsed.data;
  const { tokenExpiresAt } = response;
  const expiresAt = leaseEnd(seconds, tokenExpiresAt);
  if (!leases.add(id, { tenantId: context.tenantId, expiresAt, tokenExpiresAt })) {
    throw new FundusError(
      "secret_provider_rejected",
      `Vault returned a lease already issued for "${subject}".`,
      {
        status: 502,
        details: { subject },
      },
    );
  }
  return { data: stringFieldsOf(data ?? {}), lease: { id, renewable, expiresAt: new Date(expiresAt) } };
}

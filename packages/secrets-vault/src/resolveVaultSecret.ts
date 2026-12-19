import {
  formatSecretReference,
  parseSecretReference,
  type ISecretReference,
  type ISecretResolveContext,
} from "@fundusstack/secrets";
import { authorizePath } from "./authorizePath.ts";
import { fieldOf } from "./fieldOf.ts";
import type { VaultProviderContext } from "./interfaces/VaultProviderContext.ts";
import type { VaultResolvedSecret } from "./interfaces/VaultResolvedSecret.ts";
import { issueDynamicSecret } from "./issueDynamicSecret.ts";
import { malformedReference } from "./malformedReference.ts";
import { readKvSecret } from "./readKvSecret.ts";
import { revokeVaultLease } from "./revokeVaultLease.ts";

/** Resolves a `vault://` reference: a KV v2 field, or a field of a newly issued dynamic secret with its lease.
 *
 * @param provider - The configuration, client, cache and lease book of the provider.
 * @param input - The `vault://` reference with mount, path, field and optional KV version.
 * @param context - The tenant that asks and the signal that aborts the request.
 * @returns The field's value with its version for KV, or with its expiry and lease for a dynamic secret; `secret_forbidden` when the tenant may not read the path.
 */
export async function resolveVaultSecret(
  provider: VaultProviderContext,
  input: ISecretReference,
  context: ISecretResolveContext,
): Promise<VaultResolvedSecret> {
  const reference = parseSecretReference(formatSecretReference(input));
  if (reference?.scheme !== "vault") throw malformedReference("The secret reference is malformed.");
  const subject = formatSecretReference(reference);
  const { mount, path } = reference;
  const authorized = authorizePath({
    config: provider.config,
    tenantId: context.tenantId,
    mount,
    path,
    subject,
  });
  if (authorized.kind === "kv") {
    const secret = await readKvSecret(provider, reference, context);
    return {
      value: fieldOf({ data: secret.data, field: reference.field, subject }),
      version: String(secret.version),
    };
  }
  if (reference.version !== undefined) throw malformedReference("Only KV secrets have versions.");
  const secret = await issueDynamicSecret(provider, reference, context);
  const { id, renewable, expiresAt } = secret.lease;
  try {
    return {
      value: fieldOf({ data: secret.data, field: reference.field, subject }),
      expiresAt,
      lease: { id, isRenewable: renewable },
    };
  } catch (error) {
    await revokeVaultLease(provider, { id, subject }).catch(() => undefined);
    throw error;
  }
}
